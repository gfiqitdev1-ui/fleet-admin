import { callFn } from '../firebase';

export function setAdminRole(targetUid: string, role: 'owner' | 'support' | 'content' | null, reason: string) {
  return callFn('setAdminRole')({ targetUid, role, reason });
}
