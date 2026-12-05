import { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { subscribeAdmins } from '../services/adminService';
import type { AdminUser } from '../types/order';
import { formatOrderDate, INITIAL_OWNER_EMAIL } from '../utils/pricing';
import firebaseConfig from '../../firebase-applet-config.json';

export function AdminManagementPage() {
  const { firebaseUser, isOwner } = useAuth();
  const { showError } = useToast();

  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedDb, setCopiedDb] = useState(false);

  useEffect(() => {
    if (!isOwner) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeAdmins(
      (list) => {
        setAdmins(list);
        setLoading(false);
      },
      (err) => {
        showError(err.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [isOwner, showError]);

  if (!isOwner) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-[#0D111A] p-8 text-center">
        <h1 className="font-serif text-xl font-semibold text-[#F4E8D0]">
          Owner Permissions Required
        </h1>
        <p className="text-sm text-[#A0A0A0] mt-2">
          Only the initial owner ({INITIAL_OWNER_EMAIL}) can view authorized administrators.
        </p>
      </div>
    );
  }

  const handleCopyDb = async () => {
    try {
      await navigator.clipboard.writeText(firebaseConfig.firestoreDatabaseId);
      setCopiedDb(true);
      setTimeout(() => setCopiedDb(false), 2000);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F4E8D0]">
          Admin Management
        </h1>
        <p className="text-sm text-[#A0A0A0] mt-1">
          Spark-plan zero-trust registry. Client-side writes to <code className="font-mono text-[#C9A45C]">admins</code> are permanently disabled in Security Rules—add or revoke co-admins directly from the Firebase Console.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Firebase Console Provisioning Guide */}
        <div className="lg:col-span-5 rounded-2xl border border-[#C9A45C]/30 bg-[#0D111A] p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-[#C9A45C]" />
            <h2 className="font-serif text-lg font-semibold text-[#F4E8D0]">
              Console Provisioning Guide
            </h2>
          </div>

          <p className="text-xs text-[#A0A0A0] leading-relaxed">
            Because this system operates 100% on the free Firebase Spark plan without paid Cloud Functions, only the project owner can authorize or revoke co-admins in Firebase Console.
          </p>

          <div className="rounded-xl border border-[#C9A45C]/20 bg-[#08090C] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A0A0]">
                Firestore Database ID
              </div>
              <div className="text-xs font-mono text-[#F4E8D0] truncate">
                {firebaseConfig.firestoreDatabaseId}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyDb()}
              className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-[#C9A45C]/35 px-2.5 py-1.5 text-[11px] font-medium text-[#C9A45C] hover:bg-[#C9A45C]/10 transition-colors cursor-pointer"
            >
              {copiedDb ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedDb ? 'Copied' : 'Copy'}
            </button>
          </div>

          <ol className="list-decimal list-inside space-y-2 text-xs text-[#F4E8D0]/85 leading-relaxed">
            <li>
              In <strong>Firebase Console → Authentication → Users</strong>, create or locate the verified user and copy their <strong>UID</strong>.
            </li>
            <li>
              Open <strong>Firestore Database</strong> (<code className="font-mono text-[#C9A45C]">{firebaseConfig.firestoreDatabaseId}</code>) and open collection <code className="font-mono text-[#C9A45C]">admins</code>.
            </li>
            <li>
              Create document with <strong>Document ID</strong> = the user&apos;s UID and fields:
              <div className="mt-1.5 rounded-lg border border-[#C9A45C]/15 bg-[#08090C] p-2.5 font-mono text-[11px] text-[#C9A45C]/90 space-y-0.5">
                <div>uid: &quot;&lt;USER_UID&gt;&quot;</div>
                <div>email: &quot;&lt;VERIFIED_EMAIL&gt;&quot;</div>
                <div>role: &quot;admin&quot;</div>
                <div>displayName: &quot;Batch Coordinator&quot;</div>
                <div>createdAt: &lt;Timestamp&gt;</div>
                <div>createdBy: &quot;{firebaseUser?.uid || 'owner'}&quot;</div>
              </div>
            </li>
            <li>
              To revoke access immediately, delete that user&apos;s <code className="font-mono text-[#C9A45C]">admins/&#123;uid&#125;</code> document in Firebase Console.
            </li>
          </ol>
        </div>

        {/* Admin Directory */}
        <div className="lg:col-span-7 rounded-2xl border border-[#C9A45C]/25 bg-[#0D111A] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#C9A45C]/15 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#C9A45C]" />
              <h2 className="font-serif text-lg font-semibold text-[#F4E8D0]">
                Authorized Administrators ({admins.length})
              </h2>
            </div>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-[#C9A45C]/10">
              {admins.map((admin) => (
                <div
                  key={admin.uid}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm text-[#F4E8D0] truncate">
                        {admin.displayName || admin.email}
                      </span>
                      <span className="text-[11px] font-mono uppercase text-[#C9A45C]">
                        {admin.role}
                      </span>
                    </div>
                    <div className="text-xs text-[#A0A0A0] truncate mt-0.5">
                      {admin.email} · UID: <span className="font-mono">{admin.uid}</span>
                    </div>
                    <div className="text-[11px] text-[#A0A0A0]/75 mt-0.5">
                      Added {formatOrderDate(admin.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Security Guarantee Notice */}
      <div className="rounded-2xl border border-[#C9A45C]/20 bg-[#0D111A] p-6 space-y-2 text-xs text-[#A0A0A0] leading-relaxed">
        <h3 className="font-serif text-base font-semibold text-[#F4E8D0]">
          Zero-Trust Admin Protection (Spark Plan)
        </h3>
        <p>
          Firestore Security Rules enforce <code className="font-mono text-[#C9A45C]">allow create, update, delete: if false;</code> on the <code className="font-mono text-[#C9A45C]">admins</code> collection. No client application session can escalate privileges or modify administrator roles.
        </p>
      </div>
    </div>
  );
}
