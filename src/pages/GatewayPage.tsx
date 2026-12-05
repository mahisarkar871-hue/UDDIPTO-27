import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { BrandCrest } from '../components/BrandCrest';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import firebaseConfig from '../../firebase-applet-config.json';

export function GatewayPage() {
  const {
    signInAdminWithEmail,
    signInAdminWithGoogle,
    enterAsGuest,
    verificationPendingUser,
    ownerProvisioningPendingUser,
    resendVerificationEmail,
    recheckOwnerAccess,
    exitToGateway,
    authError,
    clearAuthError,
    isSubmitting,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    await signInAdminWithEmail(email, password);
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F0E3] via-[#F2E7D3] to-[#EADBC1] text-[#08090C] flex flex-col justify-between">
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-[#C9A45C]/60 bg-[#FFFDF8] p-7 sm:p-9 shadow-[0_24px_60px_-20px_rgba(8,9,12,0.18)]">
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center">
              <BrandCrest variant="light" size="lg" />
              <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8F6F30]">
                UDDIPTO 27 · HSC 2027
              </div>
              <h1 className="mt-2 font-serif text-3xl sm:text-[34px] font-bold tracking-tight text-[#08090C] text-balance">
                Welcome to UDDIPTO 27
              </h1>
              <p className="mt-1.5 text-sm text-[#08090C]/70">
                Hoodie Order Management System
              </p>
            </div>

            <div className="my-6 h-px bg-gradient-to-r from-transparent via-[#C9A45C]/50 to-transparent" />

            {/* Error or Verification Alert */}
            {authError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-rose-700/25 bg-rose-50 px-3.5 py-3 text-xs text-rose-900 flex items-start gap-2.5"
              >
                <AlertCircle className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <p className="leading-relaxed">{authError}</p>
                  {verificationPendingUser && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void resendVerificationEmail()}
                        disabled={isSubmitting}
                        className="rounded-lg bg-[#08090C] px-3 py-1.5 text-[11px] font-semibold text-[#F4E8D0] hover:bg-[#101D39] transition-colors"
                      >
                        Resend Verification Email
                      </button>
                      <button
                        type="button"
                        onClick={() => void exitToGateway()}
                        disabled={isSubmitting}
                        className="rounded-lg border border-[#08090C]/20 px-3 py-1.5 text-[11px] font-medium text-[#08090C] hover:bg-black/5 transition-colors"
                      >
                        Use Another Account
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Manual Owner Provisioning Guide (Spark Plan — shown only for verified mahisarkar871@gmail.com before admins/{uid} exists) */}
            {ownerProvisioningPendingUser && (
              <div className="mb-5 rounded-2xl border border-[#C9A45C] bg-[#FAF2E3] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8F6F30]">
                  <KeyRound className="h-4 w-4" />
                  Manual Owner Provisioning
                </div>
                <p className="text-xs text-[#08090C]/85 leading-relaxed">
                  Verified account detected for{' '}
                  <span className="font-semibold">{ownerProvisioningPendingUser.email}</span>.
                  To enforce zero-trust Spark security, create your owner document once in Firebase Console:
                </p>

                <div className="rounded-xl border border-[#08090C]/15 bg-white p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#08090C]/50">
                      Your Authenticated UID
                    </div>
                    <div className="text-[11px] font-mono text-[#08090C] break-all">
                      {ownerProvisioningPendingUser.uid}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyUid(ownerProvisioningPendingUser.uid)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#C9A45C]/50 bg-[#FAF2E3] px-2.5 py-1.5 text-[11px] font-semibold text-[#08090C] hover:bg-[#C9A45C]/20 transition-colors cursor-pointer"
                  >
                    {copiedUid ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy UID
                      </>
                    )}
                  </button>
                </div>

                <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#08090C]/80 leading-relaxed">
                  <li>
                    Open <strong>Firebase Console → Firestore Database</strong> and select database{' '}
                    <code className="font-mono bg-white px-1 rounded">{firebaseConfig.firestoreDatabaseId}</code>.
                  </li>
                  <li>
                    Create collection <code className="font-mono bg-white px-1 rounded">admins</code> with Document ID equal to your copied UID.
                  </li>
                  <li>
                    Add fields: <code className="font-mono bg-white px-1 rounded">uid</code> (your UID),{' '}
                    <code className="font-mono bg-white px-1 rounded">email</code> (<code className="font-mono">{ownerProvisioningPendingUser.email}</code>),{' '}
                    <code className="font-mono bg-white px-1 rounded">role</code> (<code className="font-mono">owner</code>),{' '}
                    <code className="font-mono bg-white px-1 rounded">createdAt</code> (timestamp), and{' '}
                    <code className="font-mono bg-white px-1 rounded">createdBy</code> (<code className="font-mono">firebase-console</code>).
                  </li>
                </ol>

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void recheckOwnerAccess()}
                    disabled={isSubmitting}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#08090C] px-3.5 py-2.5 text-xs font-semibold text-[#F4E8D0] border border-[#C9A45C]/50 hover:bg-[#101D39] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
                    {isSubmitting ? 'Checking Access...' : 'Verify & Enter Admin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void exitToGateway()}
                    disabled={isSubmitting}
                    className="rounded-xl border border-[#08090C]/20 px-3 py-2.5 text-xs font-medium text-[#08090C] hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {/* Admin Login Form */}
            {!ownerProvisioningPendingUser && (
              <>
                <form onSubmit={handleEmailSignIn} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#08090C]/80 flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#9C7832]" />
                      Admin Login
                    </span>
                    <span className="text-[11px] text-[#08090C]/55">Authorized UIDs Only</span>
                  </div>

                  <div>
                    <label
                      htmlFor="gateway-email"
                      className="block text-xs font-medium text-[#08090C]/80 mb-1.5"
                    >
                      Admin Email
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-[#08090C]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="gateway-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (authError) clearAuthError();
                        }}
                        placeholder="admin@example.com"
                        className="w-full rounded-xl border border-[#08090C]/18 bg-[#FAF6EE] pl-10 pr-4 py-2.5 text-sm text-[#08090C] placeholder-[#08090C]/40 focus:border-[#C9A45C] focus:bg-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="gateway-password"
                      className="block text-xs font-medium text-[#08090C]/80 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-[#08090C]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="gateway-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (authError) clearAuthError();
                        }}
                        placeholder="Enter your password"
                        className="w-full rounded-xl border border-[#08090C]/18 bg-[#FAF6EE] pl-10 pr-10 py-2.5 text-sm text-[#08090C] placeholder-[#08090C]/40 focus:border-[#C9A45C] focus:bg-white focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#08090C]/50 hover:text-[#08090C] transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-xl bg-[#08090C] px-4 py-3 text-sm font-semibold tracking-wide text-[#F4E8D0] border border-[#C9A45C]/40 hover:bg-[#101D39] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isSubmitting ? 'Authenticating...' : 'ADMIN SIGN IN'}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => void signInAdminWithGoogle()}
                  disabled={isSubmitting}
                  className="mt-2.5 w-full rounded-xl border border-[#08090C]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#08090C]/85 hover:border-[#C9A45C] hover:bg-[#FAF6EE] disabled:opacity-50 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  Continue with Google Admin Account
                </button>
              </>
            )}

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#08090C]/12" />
              <span className="text-[11px] font-medium uppercase tracking-widest text-[#08090C]/45">
                Public Access
              </span>
              <div className="h-px flex-1 bg-[#08090C]/12" />
            </div>

            {/* Guest Access Button */}
            <button
              type="button"
              onClick={enterAsGuest}
              className="w-full rounded-xl border-2 border-[#C9A45C] bg-[#FAF2E3] px-4 py-3 text-sm font-semibold text-[#08090C] hover:bg-[#C9A45C]/20 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <UserCheck className="h-4 w-4 text-[#8F6F30]" />
              ENTER AS GUEST
              <ArrowRight className="h-4 w-4 text-[#8F6F30]" />
            </button>

            <p className="mt-3 text-center text-[11px] text-[#08090C]/60 leading-relaxed">
              Guests have instant read-only access to public order records, statistics, and collection summaries. Private phone numbers remain protected.
            </p>
          </div>
        </div>
      </main>

      <Footer tone="light" />
    </div>
  );
}
