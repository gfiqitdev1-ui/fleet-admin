#!/usr/bin/env ts-node
// ─────────────────────────────────────────────────────────────────────────────
// setAdminClaim.ts — Bootstrap first admin user (and manage roles thereafter)
//
// USAGE
//   SA_KEY_PATH=./service-account.json npx ts-node scripts/setAdminClaim.ts <uid> <role>
//
// ARGUMENTS
//   uid   Firebase Auth UID of the user to grant/revoke
//   role  one of: owner | support | content | revoke
//         "revoke" removes admin claims entirely
//
// EXAMPLE
//   SA_KEY_PATH=./service-account.json npx ts-node scripts/setAdminClaim.ts abc123 owner
//
// REQUIREMENTS
//   1. Download the service-account JSON from Firebase Console
//      → Project Settings → Service Accounts → Generate New Private Key
//   2. Store the file somewhere safe (NOT committed to Git)
//   3. Set SA_KEY_PATH env var to its absolute path
//
// SECURITY NOTE
//   The service account file grants owner-level Firebase access.
//   Keep it in 1Password. Never commit it. Add *.json to .gitignore.
//
// AFTER RUNNING
//   The target user must SIGN OUT and SIGN BACK IN for the new custom
//   claim to take effect in their ID token.
// ─────────────────────────────────────────────────────────────────────────────

import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

type AdminRole = 'owner' | 'support' | 'content' | 'revoke';
const VALID_ROLES: AdminRole[] = ['owner', 'support', 'content', 'revoke'];

async function main() {
  // ── Parse args ──────────────────────────────────────────────────────────────
  const [, , uid, roleArg] = process.argv;

  if (!uid || !roleArg) {
    console.error('Usage: SA_KEY_PATH=./sa.json npx ts-node scripts/setAdminClaim.ts <uid> <role>');
    console.error('Roles: owner | support | content | revoke');
    process.exit(1);
  }

  if (!VALID_ROLES.includes(roleArg as AdminRole)) {
    console.error(`Invalid role "${roleArg}". Valid: ${VALID_ROLES.join(' | ')}`);
    process.exit(1);
  }
  const role = roleArg as AdminRole;

  // ── Load service account ────────────────────────────────────────────────────
  const saPath = process.env['SA_KEY_PATH'];
  if (!saPath) {
    console.error('Set SA_KEY_PATH env var to the path of your service-account JSON file.');
    process.exit(1);
  }

  const resolvedPath = path.resolve(saPath);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`Service account file not found: ${resolvedPath}`);
    process.exit(1);
  }

  const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));

  // ── Initialise Admin SDK ────────────────────────────────────────────────────
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  }

  // ── Verify user exists ──────────────────────────────────────────────────────
  let userRecord: admin.auth.UserRecord;
  try {
    userRecord = await admin.auth().getUser(uid);
  } catch {
    console.error(`No Firebase user found with UID: ${uid}`);
    process.exit(1);
  }

  // ── Set / revoke claims ─────────────────────────────────────────────────────
  if (role === 'revoke') {
    await admin.auth().setCustomUserClaims(uid, {});
    console.log(`\n✓ Removed all admin claims from ${userRecord.email ?? uid}`);
    console.log('  User must sign out and sign back in for the change to take effect.\n');
  } else {
    await admin.auth().setCustomUserClaims(uid, { admin: true, adminRole: role });
    console.log(`\n✓ Granted "${role}" admin claim to ${userRecord.email ?? uid}`);
    console.log('  User must sign out and sign back in for the claim to take effect.');
    console.log('  Admin site URL: https://gfiqitdev1-ui.github.io/fleet-admin\n');
  }
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
