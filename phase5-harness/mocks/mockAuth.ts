let currentUser: Record<string, unknown> | null = null;

export const authObject = {
  get currentUser() {
    return currentUser;
  },
};

export function __configureAuth(user: Record<string, unknown> | null): void {
  currentUser = user;
}

export function __makeMockUser(role: 'admin' | 'user' | 'none') {
  if (role === 'none') return null;
  const isAdmin = role === 'admin';
  return {
    uid: isAdmin ? 'admin-test-uid' : 'user-test-uid',
    email: isAdmin ? 'admin-test@taneen.local' : 'user-test@taneen.local',
    displayName: isAdmin ? 'Mock Admin' : 'Mock User',
    emailVerified: true,
    getIdTokenResult: async () => ({
      claims: isAdmin ? { admin: true } : {},
    }),
  };
}

export function getAuth(_app?: unknown): typeof authObject {
  return authObject;
}

export function onAuthStateChanged(
  _auth: unknown,
  callback: (user: Record<string, unknown> | null) => void
): () => void {
  const timer = setTimeout(() => callback(currentUser), 0);
  return () => clearTimeout(timer);
}

export async function signInWithPopup(_auth: unknown, _provider: unknown) {
  return { user: currentUser };
}

export async function signOut(_auth: unknown): Promise<void> {
  currentUser = null;
}

export class GoogleAuthProvider {
  setCustomParameters(_params: Record<string, string>): void {}
}
