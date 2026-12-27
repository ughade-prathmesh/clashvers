export const API_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL?.replace(/\/+$/, '') || 'http://localhost:3001';

export interface StoredSession {
  token: string;
  userId: string;
  username: string;
}

export function getStoredSession(): StoredSession | null {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('cw_token');
  const userId = localStorage.getItem('cw_userId');
  const username = localStorage.getItem('cw_username');
  if (!token || !userId || !username) return null;
  return { token, userId, username };
}

export function saveSession(session: StoredSession): void {
  localStorage.setItem('cw_token', session.token);
  localStorage.setItem('cw_userId', session.userId);
  localStorage.setItem('cw_username', session.username);
}

export function clearSession(): void {
  localStorage.removeItem('cw_token');
  localStorage.removeItem('cw_userId');
  localStorage.removeItem('cw_username');
}

export function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('cw_token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Navigate to the player dashboard (lobby) if logged in, otherwise to login screen */
export function navigateToLobby(router: { push: (url: string) => void }) {
  const session = getStoredSession();
  if (session) {
    router.push('/');
  } else {
    router.push('/?login=1');
  }
}

/** Navigate to login screen */
export function navigateToLogin(router: { push: (url: string) => void }) {
  router.push('/?login=1');
}
