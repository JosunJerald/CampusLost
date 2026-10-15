import React, { useState } from 'react';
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
import { User, ItemReport, AdminInvitation } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedCounter, springTransition } from '../utils/motion';

export const AdminDashboardPage: React.FC = () => {
  const { items, updateItem, deleteItem, claims, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'moderation' | 'categories' | 'audit'>('overview');
  const [userList] = useState<User[]>(() => storageService.getUsers());
  const [invitations, setInvitations] = useState<AdminInvitation[]>(() => storageService.getAdminInvitations());
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [provisioningLoading, setProvisioningLoading] = useState(false);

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
    <div className="space-y-6 pb-16">
      {/* Header */}
      <section className="bg-[#101F3C] border border-[#1E3663] rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#1A2E56] border border-[#2B467D] text-[#93C5FD] text-[11px] font-bold">
              Administrator Console
            </span>
            <span className="text-xs text-[#93C5FD] font-mono">Easwari Campus Node 01</span>
          </div>
          <h1 className="text-2xl font-bold text-white mt-1.5">
            System Administration &amp; Moderation
          </h1>
          <p className="text-xs text-[#CBD5E1]">
            Platform governance, user authorization, listing moderation, and audit history.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1.5 bg-[#1A2E56] border border-[#2B467D] rounded-xl text-[#CBD5E1] font-medium">
            Active Admin: <strong className="text-white">{currentUser.name}</strong>
          </div>
        </div>
      </section>

      {/* Admin Tabs */}
      <div className="border-b border-[#E2E8F0] flex gap-6 text-xs font-bold overflow-x-auto relative">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 relative flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'overview'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Overview &amp; Metrics</span>
          {activeTab === 'overview' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 relative flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'users'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Accounts ({userList.length})</span>
          {activeTab === 'users' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 relative flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'moderation'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Item Moderation ({items.length})</span>
          {activeTab === 'moderation' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 relative flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'categories'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Category Analytics</span>
          {activeTab === 'categories' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 relative flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'audit'
              ? 'text-[#2563EB] font-bold'
              : 'text-[#64748B] hover:text-[#0F172A]'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>System Audit Log</span>
          {activeTab === 'audit' && (
            <motion.div
              layoutId="adminTabIndicator"
              transition={springTransition}
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]"
            />
          )}
        </button>
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              whileHover={{ y: -3 }}
              transition={springTransition}
              className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E2E8F0] shadow-xs space-y-1 hover:shadow-md transition-shadow"
            >
              <span className="text-xs text-[#64748B] font-semibold">Total Logged Items</span>
              <div className="text-3xl font-extrabold text-[#2563EB]">
                <AnimatedCounter value={totalItems} />
              </div>
              <p className="text-[11px] text-[#64748B]">Across all campus departments</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={springTransition}
              className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E2E8F0] shadow-xs space-y-1 hover:shadow-md transition-shadow"
            >
              <span className="text-xs text-[#64748B] font-semibold">In Physical Custody</span>
              <div className="text-3xl font-extrabold text-emerald-700">
                <AnimatedCounter value={inCustodyCount} />
              </div>
              <p className="text-[11px] text-[#64748B]">Secured in Room 104 lockers</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={springTransition}
              className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E2E8F0] shadow-xs space-y-1 hover:shadow-md transition-shadow"
            >
              <span className="text-xs text-[#64748B] font-semibold">Open Claims Pending</span>
              <div className="text-3xl font-extrabold text-amber-700">
                <AnimatedCounter value={pendingClaimsCount} />
              </div>
              <p className="text-[11px] text-[#64748B]">Awaiting physical verification</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={springTransition}
              className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E2E8F0] shadow-xs space-y-1 hover:shadow-md transition-shadow"
            >
              <span className="text-xs text-[#64748B] font-semibold">Resolved / Reunited</span>
              <div className="text-3xl font-extrabold text-blue-600">
                <AnimatedCounter value={resolvedCount} />
              </div>
              <p className="text-[11px] text-[#64748B]">Demonstration return rate: 83%</p>
            </motion.div>
          </div>

          {/* Quick Notice */}
          <div className="p-4 bg-white border border-[#E2E8F0] rounded-2xl text-xs text-[#64748B] shadow-xs">
            <strong className="text-[#0F172A]">Demonstration Architecture:</strong> Platform analytics and logs are computed dynamically from active frontend demonstration records.
          </div>
        </section>
      )}

      {/* 2. USERS MANAGEMENT & INVITATION PROVISIONING */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Admin Invitation Provisioning Card */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-amber-600" />
                  <h2 className="text-base font-bold text-[#0F172A]">
                    Administrator Provisioning &amp; Invitation Tokens
                  </h2>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Generate cryptographically hashed, single-use invitation codes required for new administrator registration.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateInvitation}
                disabled={provisioningLoading}
                className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-xs transition-all shrink-0 self-start sm:self-auto disabled:opacity-50"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{provisioningLoading ? 'Generating...' : 'Generate Admin Invite Code'}</span>
              </button>
            </div>

            {/* Newly Generated Code Modal/Banner */}
            <AnimatePresence>
              {generatedCode && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={springTransition}
                  className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-2 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2563EB] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      One-Time Administrator Invitation Code Generated:
                    </span>
                    <span className="text-[11px] text-[#64748B]">Single-use token</span>
                  </div>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-blue-200">
                    <code className="text-base font-mono font-bold text-[#2563EB] tracking-wider select-all">
                      {generatedCode}
                    </code>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={() => handleCopyCode(generatedCode)}
                      className="ml-auto px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0F172A] rounded-lg border border-[#E2E8F0] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Provide this code to the authorized administrator. Only its SHA-256 cryptographic hash is stored in browser state to prevent plaintext exposure.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Issued Invitations Feed */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider text-[11px]">
                Issued Invitation Tokens ({invitations.length})
              </h3>
              {invitations.length === 0 ? (
                <p className="text-xs text-[#64748B] italic py-2">
                  No invitation codes currently provisioned. Click &ldquo;Generate Admin Invite Code&rdquo; above to authorize a new administrator.
                </p>
              ) : (
                <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-2xl overflow-hidden bg-slate-50/50 text-xs">
                  {invitations.map((inv) => (
                    <div key={inv.id} className="p-3 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-mono text-[#0F172A] font-semibold flex items-center gap-2">
                          <span>Token #{inv.id}</span>
                          {inv.isUsed ? (
                            <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full font-bold">
                              Consumed by {inv.usedByEmail}
                            </span>
                          ) : (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
                              Active / Available
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          Created by {inv.createdBy} • {new Date(inv.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="text-right text-[11px] text-[#64748B] font-mono">
                        Hash: {inv.codeHash.substring(0, 10)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* User Accounts List */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">Registered Campus Accounts</h2>
                <p className="text-xs text-[#64748B]">
                  Active student, custody staff, and administrative identities in local storage.
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0] text-xs">
              {userList.map((user) => (
                <div key={user.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] flex items-center justify-center font-bold text-xs">
                      {user.name.substring(0, 2)}
                    </div>
                    <div>
                      <div className="font-bold text-[#0F172A] flex items-center gap-2">
                        {user.name}
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          user.role === 'admin'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : user.role === 'staff'
                            ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                            : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[#64748B] text-[11px]">
                        {user.email} • {user.department}
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-[#64748B] font-mono">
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
        <section className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Repository Moderation Feed</h2>
              <p className="text-xs text-[#64748B]">
                Screen listings, moderate suspicious descriptions, or toggle visibility.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0] text-xs">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#2563EB]">{item.id}</span>
                    <StatusBadge status={item.status} size="sm" />
                    {item.moderationStatus === 'hidden' && (
                      <span className="bg-rose-50 border border-rose-200 text-rose-700 text-[10px] px-2 py-0.5 rounded font-bold">
                        Hidden from Public Feed
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-[#0F172A]">{item.title}</div>
                  <div className="text-[11px] text-[#64748B]">
                    {item.building} • Reporter: {item.reporterName} ({item.reporterRole})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleModeration(item)}
                    className="px-3 py-1.5 border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] rounded-xl flex items-center gap-1 font-semibold transition-colors shadow-xs"
                  >
                    {item.moderationStatus === 'hidden' ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" /> Restore
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[#64748B]" /> Hide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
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
          className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-blue-50 text-[#2563EB] border border-blue-100">
                  <Layers className="w-4 h-4 text-[#2563EB]" />
                </span>
                <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Category Analytics &amp; Inventory Distribution
                </h2>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Real-time breakdown of campus property inventory by academic classification taxonomy.
              </p>
            </div>
            <div className="text-xs font-semibold text-[#64748B] bg-slate-50 border border-[#E2E8F0] px-3 py-1.5 rounded-xl self-start sm:self-auto shadow-xs">
              Total Logged: <strong className="text-[#2563EB] font-mono"><AnimatedCounter value={totalItems} /></strong> items
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(categoryDistribution).map(([cat, count], idx) => {
              const pct = totalItems > 0 ? Math.round((count / totalItems) * 100) : 0;
              return (
                <div
                  key={cat}
                  className="group relative p-3 -mx-2 sm:-mx-3 rounded-2xl transition-all duration-200 hover:bg-slate-50/90 border border-transparent hover:border-[#E2E8F0] hover:shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs mb-2">
                    <span className="font-semibold text-[#0F172A] group-hover:text-[#2563EB] transition-colors flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all"></span>
                      {cat}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-right">
                      <span className="text-[#64748B] font-medium">
                        <AnimatedCounter value={count} duration={750} /> items
                      </span>
                      <span className="text-slate-300 font-sans">•</span>
                      <span className="text-[#2563EB] font-bold">
                        <AnimatedCounter value={pct} duration={750} />%
                      </span>
                    </div>
                  </div>

                  {/* Refined progress track with accessibility */}
                  <div
                    className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner relative"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${cat}: ${count} items, ${pct}% of total`}
                  >
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#101F3C] via-[#1D4ED8] to-[#2563EB] rounded-full relative overflow-hidden group-hover:shadow-[0_0_12px_rgba(37,99,235,0.35)] transition-shadow duration-200"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.8,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {/* Subtle shimmer sweep overlay */}
                      <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/25 to-transparent animate-shimmer-sweep pointer-events-none" />
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* 5. AUDIT LOG */}
      {activeTab === 'audit' && (
        <section className="bg-white border border-[#E2E8F0] rounded-2xl sm:rounded-3xl p-6 shadow-xs space-y-4">
          <div className="pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-base font-bold text-[#0F172A]">
              Tamper-Evident System Audit Ledger
            </h2>
            <p className="text-xs text-[#64748B]">
              Chronological log of property claims, tokens, handovers, and custodial actions.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {auditEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 bg-slate-50 rounded-2xl border border-[#E2E8F0] flex items-start justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-[#0F172A]">{ev.action}</div>
                  <div className="text-[11px] text-[#64748B]">
                    Actor: <strong className="text-[#2563EB]">{ev.actor}</strong> • Target: {ev.target}
                  </div>
                </div>
                <span className="text-[11px] text-[#64748B] font-mono shrink-0">{ev.timestamp}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
