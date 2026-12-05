import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { fetchAdminProfile } from '../services/adminService';
import type { AdminUser } from '../types/order';
import { INITIAL_OWNER_EMAIL } from '../utils/pricing';

export type AccessMode = 'gateway' | 'guest' | 'admin';

interface AuthContextValue {
  authReady: boolean;
  accessMode: AccessMode;
  firebaseUser: User | null;
  adminProfile: AdminUser | null;
  isAdmin: boolean;
  isOwner: boolean;
  verificationPendingUser: User | null;
  ownerProvisioningPendingUser: User | null;
  authError: string | null;
  isSubmitting: boolean;
  clearAuthError: () => void;
  enterAsGuest: () => void;
  signInAdminWithEmail: (email: string, password: string) => Promise<boolean>;
  signInAdminWithGoogle: () => Promise<boolean>;
  resendVerificationEmail: () => Promise<void>;
  recheckOwnerAccess: () => Promise<boolean>;
  exitToGateway: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your admin credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Authentication Console.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing authentication.';
    default:
      return error instanceof Error
        ? error.message
        : 'Unable to authenticate with Firebase.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [accessMode, setAccessMode] = useState<AccessMode>('gateway');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUser | null>(null);
  const [verificationPendingUser, setVerificationPendingUser] = useState<User | null>(null);
  const [ownerProvisioningPendingUser, setOwnerProvisioningPendingUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const verifyAuthorizedAdmin = useCallback(async (user: User): Promise<AdminUser | null> => {
    if (!user.emailVerified) {
      setVerificationPendingUser(user);
      setOwnerProvisioningPendingUser(null);
      setAdminProfile(null);
      return null;
    }

    setVerificationPendingUser(null);

    const record = await fetchAdminProfile(user.uid);
    if (record && ['owner', 'admin'].includes(record.role)) {
      setOwnerProvisioningPendingUser(null);
      return record;
    }

    const email = (user.email || '').trim().toLowerCase();
    if (email === INITIAL_OWNER_EMAIL) {
      setOwnerProvisioningPendingUser(user);
      return null;
    }

    setOwnerProvisioningPendingUser(null);
    return null;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAdminProfile(null);
        setVerificationPendingUser(null);
        setOwnerProvisioningPendingUser(null);
        setAccessMode((prev) => (prev === 'guest' ? 'guest' : 'gateway'));
        setAuthReady(true);
        return;
      }

      try {
        const profile = await verifyAuthorizedAdmin(user);
        if (profile) {
          setAdminProfile(profile);
          setAccessMode('admin');
          setAuthError(null);
        } else if (!user.emailVerified) {
          setAccessMode('gateway');
        } else if ((user.email || '').trim().toLowerCase() === INITIAL_OWNER_EMAIL) {
          setAccessMode('gateway');
        } else {
          await signOut(auth);
          setAdminProfile(null);
          setAccessMode('gateway');
          setAuthError(
            'Access denied: Your account is not listed in the authorized UDDIPTO 27 administrators.'
          );
        }
      } catch (err) {
        console.error('Admin verification failed:', err);
        setAdminProfile(null);
        setAccessMode('gateway');
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [verifyAuthorizedAdmin]);

  const enterAsGuest = useCallback(() => {
    setAuthError(null);
    setAccessMode('guest');
  }, []);

  const signInAdminWithEmail = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      setIsSubmitting(true);
      try {
        const trimmedEmail = email.trim();
        if (!trimmedEmail || !password) {
          setAuthError('Please enter both your admin email and password.');
          return false;
        }
        const credential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        if (!credential.user.emailVerified) {
          setVerificationPendingUser(credential.user);
          setAuthError(
            'Your email address is not yet verified. Please verify your email first, or sign in with Google.'
          );
          return false;
        }
        const profile = await verifyAuthorizedAdmin(credential.user);
        if (profile) {
          setAdminProfile(profile);
          setAccessMode('admin');
          return true;
        }

        if ((credential.user.email || '').trim().toLowerCase() === INITIAL_OWNER_EMAIL) {
          setOwnerProvisioningPendingUser(credential.user);
          return false;
        }

        await signOut(auth);
        setAuthError(
          'Access denied: This account does not have authorized UDDIPTO 27 administrator permissions.'
        );
        return false;
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error));
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [verifyAuthorizedAdmin]
  );

  const signInAdminWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    setIsSubmitting(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const profile = await verifyAuthorizedAdmin(credential.user);
      if (profile) {
        setAdminProfile(profile);
        setAccessMode('admin');
        return true;
      }

      if ((credential.user.email || '').trim().toLowerCase() === INITIAL_OWNER_EMAIL) {
        setOwnerProvisioningPendingUser(credential.user);
        return false;
      }

      await signOut(auth);
      setAuthError(
        `Access denied: ${credential.user.email || 'This account'} is not an authorized UDDIPTO 27 administrator.`
      );
      return false;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [verifyAuthorizedAdmin]);

  const recheckOwnerAccess = useCallback(async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) {
      setAuthError(`Please sign in with ${INITIAL_OWNER_EMAIL} first.`);
      return false;
    }

    setAuthError(null);
    setIsSubmitting(true);
    try {
      await current.reload();
      if (!current.emailVerified) {
        setVerificationPendingUser(current);
        setAuthError('Your email is not verified yet. Please verify your inbox link first.');
        return false;
      }

      const profile = await fetchAdminProfile(current.uid);
      if (!profile || !['owner', 'admin'].includes(profile.role)) {
        setAuthError(
          `Document admins/${current.uid} was not found in Firestore yet. Create it in Firebase Console with role: "owner" and click Verify again.`
        );
        return false;
      }

      setOwnerProvisioningPendingUser(null);
      setAdminProfile(profile);
      setAccessMode('admin');
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!verificationPendingUser) return;
    setIsSubmitting(true);
    try {
      await sendEmailVerification(verificationPendingUser);
      setAuthError(
        `Verification email sent to ${verificationPendingUser.email}. Check your inbox, verify, then sign in again.`
      );
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  }, [verificationPendingUser]);

  const exitToGateway = useCallback(async () => {
    setAuthError(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
    setAdminProfile(null);
    setVerificationPendingUser(null);
    setOwnerProvisioningPendingUser(null);
    setAccessMode('gateway');
  }, []);

  const isAdmin = accessMode === 'admin' && Boolean(adminProfile);
  const isOwner =
    isAdmin &&
    adminProfile?.role === 'owner' &&
    adminProfile?.email.toLowerCase() === INITIAL_OWNER_EMAIL;

  return (
    <AuthContext.Provider
      value={{
        authReady,
        accessMode,
        firebaseUser,
        adminProfile,
        isAdmin,
        isOwner,
        verificationPendingUser,
        ownerProvisioningPendingUser,
        authError,
        isSubmitting,
        clearAuthError,
        enterAsGuest,
        signInAdminWithEmail,
        signInAdminWithGoogle,
        resendVerificationEmail,
        recheckOwnerAccess,
        exitToGateway,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
