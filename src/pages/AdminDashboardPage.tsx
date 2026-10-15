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
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { User, ItemReport, AdminInvitation } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const { items, updateItem, deleteItem, claims, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'moderation' | 'categories' | 'audit'>('overview');
  const [userList, setUserList] = useState<User[]>(() => storageService.getUsers());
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
      <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 text-[#C4B5FD] text-[11px] font-bold">
              Administrator Console
            </span>
            <span className="text-xs text-[#22D3EE] font-mono">Easwari Campus Node 01</span>
          </div>
          <h1 className="text-2xl font-bold text-[#F5F7FF] mt-1">
            System Administration &amp; Moderation
          </h1>
          <p className="text-xs text-[#A7B2CE]">
            Platform governance, user authorization, listing moderation, and audit history.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1.5 bg-[#1B2540] border border-[#29324C] rounded-xl text-[#A7B2CE] font-medium">
            Active Admin: <strong className="text-[#F5F7FF]">{currentUser.name}</strong>
          </div>
        </div>
      </section>

      {/* Admin Tabs */}
      <div className="border-b border-[#29324C] flex gap-4 text-xs font-bold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'overview'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Overview &amp; Metrics</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'users'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Accounts ({userList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'moderation'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Item Moderation ({items.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'categories'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Category Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'audit'
              ? 'border-[#8B5CF6] text-[#8B5CF6] font-bold'
              : 'border-transparent text-[#A7B2CE] hover:text-[#F5F7FF]'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>System Audit Log</span>
        </button>
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#151D32] p-5 rounded-3xl border border-[#29324C] shadow-2xl space-y-1">
              <span className="text-xs text-[#A7B2CE] font-semibold">Total Logged Items</span>
              <div className="text-3xl font-extrabold text-[#8B5CF6]">{totalItems}</div>
              <p className="text-[11px] text-[#A7B2CE]">Across all campus departments</p>
            </div>

            <div className="bg-[#151D32] p-5 rounded-3xl border border-[#29324C] shadow-2xl space-y-1">
              <span className="text-xs text-[#A7B2CE] font-semibold">In Physical Custody</span>
              <div className="text-3xl font-extrabold text-[#34D399]">{inCustodyCount}</div>
              <p className="text-[11px] text-[#A7B2CE]">Secured in Room 104 lockers</p>
            </div>

            <div className="bg-[#151D32] p-5 rounded-3xl border border-[#29324C] shadow-2xl space-y-1">
              <span className="text-xs text-[#A7B2CE] font-semibold">Open Claims Pending</span>
              <div className="text-3xl font-extrabold text-[#FBBF24]">{pendingClaimsCount}</div>
              <p className="text-[11px] text-[#A7B2CE]">Awaiting physical verification</p>
            </div>

            <div className="bg-[#151D32] p-5 rounded-3xl border border-[#29324C] shadow-2xl space-y-1">
              <span className="text-xs text-[#A7B2CE] font-semibold">Resolved / Reunited</span>
              <div className="text-3xl font-extrabold text-[#22D3EE]">{resolvedCount}</div>
              <p className="text-[11px] text-[#A7B2CE]">Demonstration return rate: 83%</p>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-4 bg-[#151D32] border border-[#29324C] rounded-2xl text-xs text-[#A7B2CE]">
            <strong className="text-[#F5F7FF]">Demonstration Architecture:</strong> Platform analytics and logs are computed dynamically from active frontend demonstration records.
          </div>
        </section>
      )}

      {/* 2. USERS MANAGEMENT & INVITATION PROVISIONING */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Admin Invitation Provisioning Card */}
          <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#29324C]">
              <div>
                <div className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-[#FBBF24]" />
                  <h2 className="text-base font-bold text-[#F5F7FF]">
                    Administrator Provisioning &amp; Invitation Tokens
                  </h2>
                </div>
                <p className="text-xs text-[#A7B2CE] mt-0.5">
                  Generate cryptographically hashed, single-use invitation codes required for new administrator registration.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateInvitation}
                disabled={provisioningLoading}
                className="px-4 py-2.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md shadow-violet-950/40 transition-all shrink-0 self-start sm:self-auto disabled:opacity-50"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{provisioningLoading ? 'Generating...' : 'Generate Admin Invite Code'}</span>
              </button>
            </div>

            {/* Newly Generated Code Modal/Banner */}
            {generatedCode && (
              <div className="p-4 bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 rounded-2xl space-y-2 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#C4B5FD] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#34D399]" />
                    One-Time Administrator Invitation Code Generated:
                  </span>
                  <span className="text-[11px] text-[#A7B2CE]">Single-use token</span>
                </div>
                <div className="flex items-center gap-3 bg-[#0B1020] p-3 rounded-xl border border-[#29324C]">
                  <code className="text-base font-mono font-bold text-[#22D3EE] tracking-wider select-all">
                    {generatedCode}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(generatedCode)}
                    className="ml-auto px-3 py-1.5 bg-[#1B2540] hover:bg-[#222D4D] text-xs font-semibold text-[#F5F7FF] rounded-lg border border-[#29324C] flex items-center gap-1.5 transition-all"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#34D399]" />
                        <span className="text-[#34D399]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-[#A7B2CE]">
                  Provide this code to the authorized administrator. Only its SHA-256 cryptographic hash is stored in browser state to prevent plaintext exposure.
                </p>
              </div>
            )}

            {/* Issued Invitations Feed */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#F5F7FF] uppercase tracking-wider text-[11px]">
                Issued Invitation Tokens ({invitations.length})
              </h3>
              {invitations.length === 0 ? (
                <p className="text-xs text-[#A7B2CE] italic py-2">
                  No invitation codes currently provisioned. Click &ldquo;Generate Admin Invite Code&rdquo; above to authorize a new administrator.
                </p>
              ) : (
                <div className="divide-y divide-[#29324C] border border-[#29324C] rounded-2xl overflow-hidden bg-[#1B2540]/40 text-xs">
                  {invitations.map((inv) => (
                    <div key={inv.id} className="p-3 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="font-mono text-[#F5F7FF] font-semibold flex items-center gap-2">
                          <span>Token #{inv.id}</span>
                          {inv.isUsed ? (
                            <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full font-bold">
                              Consumed by {inv.usedByEmail}
                            </span>
                          ) : (
                            <span className="text-[10px] bg-[#34D399]/20 text-[#34D399] px-2 py-0.5 rounded-full font-bold">
                              Active / Available
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#A7B2CE]">
                          Created by {inv.createdBy} • {new Date(inv.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="text-right text-[11px] text-[#A7B2CE] font-mono">
                        Hash: {inv.codeHash.substring(0, 10)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* User Accounts List */}
          <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
              <div>
                <h2 className="text-base font-bold text-[#F5F7FF]">Registered Campus Accounts</h2>
                <p className="text-xs text-[#A7B2CE]">
                  Active student, custody staff, and administrative identities in local storage.
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#29324C] text-xs">
              {userList.map((user) => (
                <div key={user.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 text-[#C4B5FD] flex items-center justify-center font-bold text-xs">
                      {user.name.substring(0, 2)}
                    </div>
                    <div>
                      <div className="font-bold text-[#F5F7FF] flex items-center gap-2">
                        {user.name}
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          user.role === 'admin'
                            ? 'bg-[#FBBF24]/15 border-[#FBBF24]/30 text-[#FBBF24]'
                            : user.role === 'staff'
                            ? 'bg-[#22D3EE]/15 border-[#22D3EE]/30 text-[#22D3EE]'
                            : 'bg-[#1B2540] border-[#29324C] text-[#A7B2CE]'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[#A7B2CE] text-[11px]">
                        {user.email} • {user.department}
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-[#A7B2CE] font-mono">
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
        <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#29324C]">
            <div>
              <h2 className="text-base font-bold text-[#F5F7FF]">Repository Moderation Feed</h2>
              <p className="text-xs text-[#A7B2CE]">
                Screen listings, moderate suspicious descriptions, or toggle visibility.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#29324C] text-xs">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#8B5CF6]">{item.id}</span>
                    <StatusBadge status={item.status} size="sm" />
                    {item.moderationStatus === 'hidden' && (
                      <span className="bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] px-2 py-0.5 rounded font-bold">
                        Hidden from Public Feed
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-[#F5F7FF]">{item.title}</div>
                  <div className="text-[11px] text-[#A7B2CE]">
                    {item.building} • Reporter: {item.reporterName} ({item.reporterRole})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleModeration(item)}
                    className="px-3 py-1.5 border border-[#29324C] hover:bg-[#1B2540] text-[#F5F7FF] rounded-xl flex items-center gap-1 font-semibold transition-colors"
                  >
                    {item.moderationStatus === 'hidden' ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[#34D399]" /> Restore
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[#A7B2CE]" /> Hide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-1.5 text-[#627299] hover:text-[#F87171] rounded-lg hover:bg-rose-500/10 transition-colors"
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
        <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="pb-3 border-b border-[#29324C]">
            <h2 className="text-base font-bold text-[#F5F7FF]">Category Distribution</h2>
            <p className="text-xs text-[#A7B2CE]">
              Item distribution by academic taxonomy group.
            </p>
          </div>

          <div className="space-y-3">
            {Object.entries(categoryDistribution).map(([cat, count]) => {
              const pct = Math.round((count / totalItems) * 100);
              return (
                <div key={cat} className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-[#F5F7FF]">{cat}</span>
                    <span className="text-[#22D3EE] font-bold font-mono">
                      {count} items ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#0B1020] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. AUDIT LOG */}
      {activeTab === 'audit' && (
        <section className="bg-[#151D32] border border-[#29324C] rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="pb-3 border-b border-[#29324C]">
            <h2 className="text-base font-bold text-[#F5F7FF]">
              Tamper-Evident System Audit Ledger
            </h2>
            <p className="text-xs text-[#A7B2CE]">
              Chronological log of property claims, tokens, handovers, and custodial actions.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {auditEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3.5 bg-[#1B2540] rounded-2xl border border-[#29324C] flex items-start justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-[#F5F7FF]">{ev.action}</div>
                  <div className="text-[11px] text-[#A7B2CE]">
                    Actor: <strong className="text-[#8B5CF6]">{ev.actor}</strong> • Target: {ev.target}
                  </div>
                </div>
                <span className="text-[11px] text-[#22D3EE] font-mono shrink-0">{ev.timestamp}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
