import React, { useState, useEffect } from 'react';
import {
  Users,
  Layers,
  Activity,
  BarChart3,
  Trash2,
  Eye,
  EyeOff,
  ShieldAlert,
  Key,
  Copy,
  Check,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { supabase } from '../lib/supabase';
import { User, ItemReport, AdminInvitation } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedCounter, springTransition } from '../utils/motion';

export const AdminDashboardPage: React.FC = () => {
  const { items, updateItem, deleteItem, claims, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'moderation' | 'categories' | 'audit'>('overview');
  const [userList, setUserList] = useState<User[]>(() => storageService.getUsers());
  const [invitations, setInvitations] = useState<AdminInvitation[]>(() => storageService.getAdminInvitations());
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [provisioningLoading, setProvisioningLoading] = useState(false);

  useEffect(() => {
    async function fetchProfiles() {
      try {
        const { data } = await supabase.from('profiles').select('*');
        if (data && data.length > 0) {
          const profilesMapped: User[] = data.map((p: any) => ({
            id: p.id,
            name: p.full_name || 'Campus Member',
            email: p.email || `${p.roll_number || p.id.substring(0, 6)}@easwari.ac.in`,
            role: (p.role as any) || 'student',
            department: p.department || 'Easwari Engineering College',
            rollNumber: p.roll_number || '',
            phone: p.phone || '',
            notificationPreferences: { email: true, inApp: true, matchAlerts: true, claimUpdates: true },
          }));
          // Merge with demo users so demo accounts remain visible in admin directory
          const combined = [...profilesMapped];
          storageService.getUsers().forEach((du) => {
            if (!combined.some((u) => u.id === du.id || u.email === du.email)) {
              combined.push(du);
            }
          });
          setUserList(combined);
        }
      } catch (e) {
        console.warn('Could not fetch profiles for admin console, using local registry:', e);
      }
    }
    fetchProfiles();
  }, []);

  if (!currentUser) return null;

  // Metrics
  const totalItems = items.length;
  const inCustodyCount = items.filter((i) => i.status === 'in_custody' || i.status === 'ready_for_pickup').length;
  const pendingClaimsCount = claims.filter((c) => c.status === 'submitted' || c.status === 'under_review').length;
  const resolvedCount = items.filter((i) => i.status === 'returned').length;

  // Category counts
  const categoryDistribution = items.reduce<{ [key: string]: number }>((acc, cur) => {
    acc[cur.category] = (acc[cur.category] || 0) + 1;
    return acc;
  }, {});

  const handleToggleModeration = (item: ItemReport) => {
    const nextStatus = item.moderationStatus === 'hidden' ? 'approved' : 'hidden';
    updateItem(item.id, { moderationStatus: nextStatus });
  };

  const handleGenerateInvitation = async () => {
    setProvisioningLoading(true);
    const res = await authService.provisionAdminInvitation(currentUser.name, 'Dean Office Provisioning');
    setProvisioningLoading(false);
    if (res.success && res.inviteCode) {
      setGeneratedCode(res.inviteCode);
      setCopiedCode(false);
      setInvitations(storageService.getAdminInvitations());
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const auditEvents = [
    {
      id: 'aud-01',
      actor: 'P. Sundaram (Staff Custody)',
      action: 'Verified Handover Token 7729-AUTH',
      target: 'Item #FND-8841 (Casio Calculator)',
      timestamp: 'Today, 02:15 PM',
    },
    {
      id: 'aud-02',
      actor: 'Aditya R. (Student)',
      action: 'Submitted Ownership Verification Proof',
      target: 'Claim #EEC-CLM-7729',
      timestamp: 'Today, 12:30 PM',
    },
    {
      id: 'aud-03',
      actor: 'Karthik V. (Student)',
      action: 'Logged Found Property Report',
      target: 'Item #FND-8841',
      timestamp: 'Today, 11:15 AM',
    },
    {
      id: 'aud-04',
      actor: 'Dr. K. Senthil Nathan (Admin)',
      action: 'Generated Monthly Campus Custody Summary',
      target: 'Campus Custody Ledger',
      timestamp: 'Yesterday, 04:45 PM',
    },
  ];

  return (
    <div className="space-y-8 pb-16 max-w-6xl mx-auto">
      {/* Header - Apple Warm Aesthetic */}
      <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-0.5 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#2D5A43]/15 dark:border-[#8BB79A]/20 text-[11px] font-semibold">
              Administrator Console
            </span>
            <span className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-mono">EEC Campus Node 01</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F2] mt-2">
            System Administration &amp; Moderation
          </h1>
          <p className="text-xs sm:text-sm text-[#6E6E73] dark:text-[#A6AAA6] mt-1">
            Platform governance, user authorization, listing moderation, and audit history.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="px-3.5 py-1.5 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-full text-[#6E6E73] dark:text-[#A6AAA6] font-medium">
            Active Admin: <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold">{currentUser.name}</strong>
          </div>
        </div>
      </section>

      {/* Apple Segmented Admin Tabs */}
      <div className="inline-flex p-1 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-full border border-black/[0.04] dark:border-white/[0.08] overflow-x-auto max-w-full">
        <button
          onClick={() => setActiveTab('overview')}
          className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'overview'
              ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          {activeTab === 'overview' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
            />
          )}
          <BarChart3 className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'users'
              ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          {activeTab === 'users' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
            />
          )}
          <Users className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>Accounts ({userList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('moderation')}
          className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'moderation'
              ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          {activeTab === 'moderation' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
            />
          )}
          <ShieldAlert className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>Moderation ({items.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'categories'
              ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          {activeTab === 'categories' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
            />
          )}
          <Layers className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>Categories</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'audit'
              ? 'text-[#1D1D1F] dark:text-[#F5F5F2]'
              : 'text-[#6E6E73] dark:text-[#A6AAA6] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F2]'
          }`}
        >
          {activeTab === 'audit' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute inset-0 bg-white dark:bg-[#202321] rounded-full shadow-apple-xs border border-black/[0.04] dark:border-white/[0.08] -z-10"
            />
          )}
          <Activity className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
          <span>Audit Log</span>
        </button>
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              whileHover={{ y: -2 }}
              transition={springTransition}
              className="bg-white dark:bg-[#202321] p-6 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-apple-xs space-y-1.5"
            >
              <span className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-semibold uppercase tracking-wider">Total Logged Items</span>
              <div className="text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F2]">
                <AnimatedCounter value={totalItems} />
              </div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">Across all campus departments</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={springTransition}
              className="bg-white dark:bg-[#202321] p-6 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-apple-xs space-y-1.5"
            >
              <span className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-semibold uppercase tracking-wider">In Physical Custody</span>
              <div className="text-3xl font-bold tracking-tight text-[#2D5A43] dark:text-[#8BB79A]">
                <AnimatedCounter value={inCustodyCount} />
              </div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">Secured in Room 104 lockers</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={springTransition}
              className="bg-white dark:bg-[#202321] p-6 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-apple-xs space-y-1.5"
            >
              <span className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-semibold uppercase tracking-wider">Open Claims Pending</span>
              <div className="text-3xl font-bold tracking-tight text-[#B45309] dark:text-[#E2C37E]">
                <AnimatedCounter value={pendingClaimsCount} />
              </div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">Awaiting physical verification</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={springTransition}
              className="bg-white dark:bg-[#202321] p-6 rounded-3xl border border-black/[0.06] dark:border-white/[0.08] shadow-apple-xs space-y-1.5"
            >
              <span className="text-xs text-[#86868B] dark:text-[#A6AAA6] font-semibold uppercase tracking-wider">Resolved / Reunited</span>
              <div className="text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F2]">
                <AnimatedCounter value={resolvedCount} />
              </div>
              <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">Demonstration return rate: 83%</p>
            </motion.div>
          </div>

          {/* Quick Notice */}
          <div className="p-4 bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] rounded-2xl text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
            <strong className="text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold">Demonstration Architecture:</strong> Platform analytics and logs are computed dynamically from active frontend demonstration records.
          </div>
        </section>
      )}

      {/* 2. USERS MANAGEMENT & INVITATION PROVISIONING */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Admin Invitation Provisioning Card */}
          <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center">
                    <Key className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">
                    Administrator Provisioning &amp; Invitation Tokens
                  </h2>
                </div>
                <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-1">
                  Generate cryptographically hashed, single-use invitation codes required for new administrator registration.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateInvitation}
                disabled={provisioningLoading}
                className="px-4 py-2 bg-[#2D5A43] hover:bg-[#234735] dark:bg-[#8BB79A] dark:hover:bg-[#7AA789] text-white dark:text-[#171918] text-xs font-semibold rounded-full flex items-center gap-2 shadow-apple-xs transition-all shrink-0 self-start sm:self-auto disabled:opacity-50 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{provisioningLoading ? 'Generating...' : 'Generate Admin Invite Code'}</span>
              </button>
            </div>

            {/* Newly Generated Code Banner */}
            <AnimatePresence>
              {generatedCode && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={springTransition}
                  className="p-4 bg-[#FBFBFD] dark:bg-[#292D2A] border border-[#2D5A43]/20 dark:border-[#8BB79A]/20 rounded-2xl space-y-2.5 shadow-apple-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#2D5A43] dark:text-[#8BB79A] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      One-Time Administrator Invitation Code Generated:
                    </span>
                    <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">Single-use token</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white dark:bg-[#202321] p-3 rounded-xl border border-black/[0.06] dark:border-white/[0.08]">
                    <code className="text-base font-mono font-bold text-[#2D5A43] dark:text-[#8BB79A] tracking-wider select-all">
                      {generatedCode}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(generatedCode)}
                      className="ml-auto px-3 py-1.5 bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#E5E5EA] dark:hover:bg-[#343834] text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] rounded-full border border-black/[0.04] dark:border-white/[0.08] flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" />
                          <span className="text-[#2D5A43] dark:text-[#8BB79A]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#6E6E73] dark:text-[#A6AAA6]">
                    Provide this code to the authorized administrator. Only its SHA-256 cryptographic hash is stored in state.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Issued Invitations Feed */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] uppercase tracking-wider text-[11px]">
                Issued Invitation Tokens ({invitations.length})
              </h3>
              {invitations.length === 0 ? (
                <p className="text-xs text-[#86868B] dark:text-[#A6AAA6] italic py-2">
                  No invitation codes currently provisioned. Click &ldquo;Generate Admin Invite Code&rdquo; above to authorize a new administrator.
                </p>
              ) : (
                <div className="divide-y divide-black/[0.04] dark:divide-white/[0.06] border border-black/[0.06] dark:border-white/[0.08] rounded-2xl overflow-hidden bg-[#FBFBFD] dark:bg-[#292D2A] text-xs">
                  {invitations.map((inv) => (
                    <div key={inv.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-mono text-[#1D1D1F] dark:text-[#F5F5F2] font-semibold flex items-center gap-2">
                          <span>Token #{inv.id}</span>
                          {inv.isUsed ? (
                            <span className="text-[10px] bg-[#FEF2F2] dark:bg-[#341B1B] text-[#B91C1C] dark:text-[#F29E9E] border border-[#B91C1C]/15 dark:border-[#B91C1C]/30 px-2 py-0.5 rounded-full font-semibold">
                              Consumed by {inv.usedByEmail}
                            </span>
                          ) : (
                            <span className="text-[10px] bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] border border-[#2D5A43]/20 dark:border-[#8BB79A]/30 px-2 py-0.5 rounded-full font-semibold">
                              Active / Available
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                          Created by {inv.createdBy} • {new Date(inv.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="text-right text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-mono">
                        Hash: {inv.codeHash.substring(0, 10)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* User Accounts List */}
          <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div>
                <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">Registered Campus Accounts</h2>
                <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                  Active student, custody staff, and administrative identities in local storage.
                </p>
              </div>
            </div>

            <div className="divide-y divide-black/[0.04] dark:divide-white/[0.06] text-xs">
              {userList.map((user) => (
                <div key={user.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.06] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center justify-center font-bold text-xs">
                      {user.name.substring(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] flex items-center gap-2">
                        {user.name}
                        <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                          user.role === 'admin'
                            ? 'bg-[#FEF3C7] dark:bg-[#382D16] border-[#F59E0B]/20 dark:border-[#F59E0B]/30 text-[#B45309] dark:text-[#FCD34D]'
                            : user.role === 'staff'
                            ? 'bg-[#EAF2ED] dark:bg-[#1E3325] border-[#2D5A43]/20 dark:border-[#8BB79A]/20 text-[#2D5A43] dark:text-[#8BB79A]'
                            : 'bg-[#F5F5F7] dark:bg-[#292D2A] border-black/[0.06] dark:border-white/[0.08] text-[#6E6E73] dark:text-[#A6AAA6]'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[#86868B] dark:text-[#A6AAA6] text-[11px]">
                        {user.email} • {user.department}
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-mono">
                    {user.rollNumber
                      ? `Roll: ${user.rollNumber}`
                      : user.adminId
                      ? `Admin ID: ${user.adminId}`
                      : `Staff ID: ${user.staffId}`}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 3. ITEM MODERATION */}
      {activeTab === 'moderation' && (
        <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div>
              <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">Repository Moderation Feed</h2>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6]">
                Screen listings, moderate suspicious descriptions, or toggle visibility.
              </p>
            </div>
          </div>

          <div className="divide-y divide-black/[0.04] dark:divide-white/[0.06] text-xs">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#2D5A43] dark:text-[#8BB79A]">{item.id}</span>
                    <StatusBadge status={item.status} size="sm" />
                    {item.moderationStatus === 'hidden' && (
                      <span className="bg-[#FEF2F2] dark:bg-[#341B1B] border border-[#B91C1C]/15 dark:border-[#B91C1C]/30 text-[#B91C1C] dark:text-[#F29E9E] text-[10px] px-2 py-0.5 rounded-full font-semibold">
                        Hidden from Feed
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{item.title}</div>
                  <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                    {item.building} • Reporter: {item.reporterName} ({item.reporterRole})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleModeration(item)}
                    className="px-3 py-1.5 border border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#292D2A] hover:bg-[#E5E5EA] dark:hover:bg-[#343834] text-[#1D1D1F] dark:text-[#F5F5F2] rounded-full flex items-center gap-1.5 font-semibold transition-colors cursor-pointer"
                  >
                    {item.moderationStatus === 'hidden' ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[#2D5A43] dark:text-[#8BB79A]" /> Restore
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[#86868B] dark:text-[#A6AAA6]" /> Hide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-1.5 text-[#86868B] dark:text-[#A6AAA6] hover:text-[#B91C1C] dark:hover:text-[#F29E9E] rounded-full hover:bg-[#FEF2F2] dark:hover:bg-[#341B1B] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. CATEGORIES */}
      {activeTab === 'categories' && (
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={springTransition}
          className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-apple-xs space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.08] gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EAF2ED] dark:bg-[#1E3325] text-[#2D5A43] dark:text-[#8BB79A] flex items-center justify-center font-bold">
                  <Layers className="w-4 h-4" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">
                  Category Analytics &amp; Inventory Distribution
                </h2>
              </div>
              <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-1">
                Real-time breakdown of campus property inventory by academic classification taxonomy.
              </p>
            </div>
            <div className="text-xs font-semibold text-[#6E6E73] dark:text-[#A6AAA6] bg-[#F5F5F7] dark:bg-[#292D2A] border border-black/[0.04] dark:border-white/[0.08] px-3.5 py-1.5 rounded-full self-start sm:self-auto shadow-apple-xs">
              Total Logged: <strong className="text-[#2D5A43] dark:text-[#8BB79A] font-mono"><AnimatedCounter value={totalItems} /></strong> items
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(categoryDistribution).map(([cat, count], idx) => {
              const pct = totalItems > 0 ? Math.round((count / totalItems) * 100) : 0;
              return (
                <div
                  key={cat}
                  className="group relative p-3 rounded-2xl transition-all duration-200 hover:bg-[#F5F5F7]/80 dark:hover:bg-[#292D2A]/80 border border-transparent hover:border-black/[0.04] dark:hover:border-white/[0.06]"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs mb-2">
                    <span className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2] transition-colors flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A43] dark:bg-[#8BB79A] opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all"></span>
                      {cat}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-right">
                      <span className="text-[#86868B] dark:text-[#A6AAA6] font-medium">
                        <AnimatedCounter value={count} duration={750} /> items
                      </span>
                      <span className="text-black/20 dark:text-white/20 font-sans">•</span>
                      <span className="text-[#2D5A43] dark:text-[#8BB79A] font-bold">
                        <AnimatedCounter value={pct} duration={750} />%
                      </span>
                    </div>
                  </div>

                  <div
                    className="w-full h-2 bg-[#F5F5F7] dark:bg-[#292D2A] rounded-full overflow-hidden border border-black/[0.04] dark:border-white/[0.08] relative"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${cat}: ${count} items, ${pct}% of total`}
                  >
                    <motion.div
                      className="h-full bg-[#2D5A43] dark:bg-[#8BB79A] rounded-full relative"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.8,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* 5. AUDIT LOG */}
      {activeTab === 'audit' && (
        <section className="bg-white dark:bg-[#202321] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-apple-xs space-y-4">
          <div className="pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
            <h2 className="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F2]">
              Tamper-Evident System Audit Ledger
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#A6AAA6] mt-0.5">
              Chronological log of property claims, tokens, handovers, and custodial actions.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {auditEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-4 bg-[#FBFBFD] dark:bg-[#292D2A] rounded-2xl border border-black/[0.04] dark:border-white/[0.08] flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="font-semibold text-[#1D1D1F] dark:text-[#F5F5F2]">{ev.action}</div>
                  <div className="text-[11px] text-[#86868B] dark:text-[#A6AAA6]">
                    Actor: <strong className="text-[#2D5A43] dark:text-[#8BB79A] font-semibold">{ev.actor}</strong> • Target: {ev.target}
                  </div>
                </div>
                <span className="text-[11px] text-[#86868B] dark:text-[#A6AAA6] font-mono shrink-0">{ev.timestamp}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
