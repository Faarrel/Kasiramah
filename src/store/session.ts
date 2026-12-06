import { useLiveQuery } from 'dexie-react-hooks';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from '../db/schema';
import { can, type Action } from '../services/permissions';

export const useSession = create<{ userId?: string }>()(persist(() => ({}), { name: 'resto-session' }));

export function useCurrentUser() {
  const userId = useSession((s) => s.userId);
  return useLiveQuery(() => (userId ? db.users.get(userId) : undefined), [userId]);
}

export function useCan(action: Action) {
  return can(useCurrentUser()?.role, action);
}

export const logout = () => useSession.setState({ userId: undefined });
