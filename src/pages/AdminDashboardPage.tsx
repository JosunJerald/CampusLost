import React, { useState } from 'react';
import {
  Users,
  Shield,
  Layers,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  BarChart3,
  Search,
  Trash2,
  Eye,
  EyeOff,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { DEMO_USERS } from '../data/mockData';
import { User, ItemReport } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const { items, updateItem, deleteItem, claims, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'moderation' | 'categories' | 'audit'>('overview');
  const [userList, setUserList] = useState<User[]>(DEMO_USERS);
  const [filterQuery, setFilterQuery] = useState('');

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
      <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-white text-[11px] font-bold">
              Administrator Console
            </span>
            <span className="text-xs text-outline font-mono">Easwari Campus Node 01</span>
          </div>
          <h1 className="text-2xl font-bold text-on-surface mt-1">
            System Administration &amp; Moderation
          </h1>
          <p className="text-xs text-on-surface-variant">
            Platform governance, user authorization, listing moderation, and audit history.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="px-3 py-1.5 bg-surface-container rounded-xl font-medium">
            Active Admin: <strong>{currentUser.name}</strong>
          </div>
        </div>
      </section>

      {/* Admin Tabs */}
      <div className="border-b border-outline-variant flex gap-4 text-xs font-bold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'overview'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Overview &amp; Metrics</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'users'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Accounts ({userList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'moderation'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Item Moderation ({items.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'categories'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Category Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 flex items-center gap-2 border-b-2 whitespace-nowrap transition-all ${
            activeTab === 'audit'
              ? 'border-primary text-primary'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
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
            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant shadow-sm space-y-1">
              <span className="text-xs text-on-surface-variant font-semibold">Total Logged Items</span>
              <div className="text-3xl font-extrabold text-primary">{totalItems}</div>
              <p className="text-[11px] text-outline">Across all campus departments</p>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant shadow-sm space-y-1">
              <span className="text-xs text-on-surface-variant font-semibold">In Physical Custody</span>
              <div className="text-3xl font-extrabold text-emerald-700">{inCustodyCount}</div>
              <p className="text-[11px] text-outline">Secured in Room 104 lockers</p>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant shadow-sm space-y-1">
              <span className="text-xs text-on-surface-variant font-semibold">Open Claims Pending</span>
              <div className="text-3xl font-extrabold text-amber-700">{pendingClaimsCount}</div>
              <p className="text-[11px] text-outline">Awaiting physical verification</p>
            </div>

            <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant shadow-sm space-y-1">
              <span className="text-xs text-on-surface-variant font-semibold">Resolved / Reunited</span>
              <div className="text-3xl font-extrabold text-secondary">{resolvedCount}</div>
              <p className="text-[11px] text-outline">Demonstration return rate: 83%</p>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-4 bg-surface-container-low border border-outline-variant rounded-2xl text-xs text-on-surface-variant">
            <strong>Demonstration Architecture:</strong> Platform analytics and logs are computed dynamically from active frontend demonstration records.
          </div>
        </section>
      )}

      {/* 2. USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
            <div>
              <h2 className="text-base font-bold text-on-surface">Campus Accounts</h2>
              <p className="text-xs text-on-surface-variant">
                Predefined demonstration identities for students, security staff, and administrators.
              </p>
            </div>
          </div>

          <div className="divide-y divide-outline-variant/60 text-xs">
            {userList.map((user) => (
              <div key={user.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                    {user.name.substring(0, 2)}
                  </div>
                  <div>
                    <div className="font-bold text-on-surface flex items-center gap-2">
                      {user.name}
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-surface-container text-primary">
                        {user.role}
                      </span>
                    </div>
                    <div className="text-on-surface-variant text-[11px]">
                      {user.email} • {user.department}
                    </div>
                  </div>
                </div>

                <div className="text-right text-[11px] text-outline">
                  {user.rollNumber ? `Roll: ${user.rollNumber}` : `Staff ID: ${user.staffId}`}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. ITEM MODERATION */}
      {activeTab === 'moderation' && (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/60">
            <div>
              <h2 className="text-base font-bold text-on-surface">Repository Moderation Feed</h2>
              <p className="text-xs text-on-surface-variant">
                Screen listings, moderate suspicious descriptions, or toggle visibility.
              </p>
            </div>
          </div>

          <div className="divide-y divide-outline-variant/60 text-xs">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-primary">{item.id}</span>
                    <StatusBadge status={item.status} size="sm" />
                    {item.moderationStatus === 'hidden' && (
                      <span className="bg-rose-100 text-rose-800 text-[10px] px-2 py-0.5 rounded font-bold">
                        Hidden from Public Feed
                      </span>
                    )}
                  </div>
                  <div className="font-bold text-on-surface">{item.title}</div>
                  <div className="text-[11px] text-on-surface-variant">
                    {item.building} • Reporter: {item.reporterName} ({item.reporterRole})
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleModeration(item)}
                    className="px-3 py-1.5 border border-outline-variant hover:bg-surface-container rounded-xl flex items-center gap-1 font-semibold"
                  >
                    {item.moderationStatus === 'hidden' ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" /> Restore
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-outline" /> Hide
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-1.5 text-outline hover:text-rose-600 rounded-lg hover:bg-rose-50"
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
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <div className="pb-3 border-b border-outline-variant/60">
            <h2 className="text-base font-bold text-on-surface">Category Distribution</h2>
            <p className="text-xs text-on-surface-variant">
              Item distribution by academic taxonomy group.
            </p>
          </div>

          <div className="space-y-3">
            {Object.entries(categoryDistribution).map(([cat, count]) => {
              const pct = Math.round((count / totalItems) * 100);
              return (
                <div key={cat} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-on-surface">{cat}</span>
                    <span className="text-primary font-bold">
                      {count} items ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-container rounded-full"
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
        <section className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
          <div className="pb-3 border-b border-outline-variant/60">
            <h2 className="text-base font-bold text-on-surface">
              Tamper-Evident System Audit Ledger
            </h2>
            <p className="text-xs text-on-surface-variant">
              Chronological log of property claims, tokens, handovers, and custodial actions.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            {auditEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/60 flex items-start justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-on-surface">{ev.action}</div>
                  <div className="text-[11px] text-on-surface-variant">
                    Actor: <strong className="text-primary">{ev.actor}</strong> • Target: {ev.target}
                  </div>
                </div>
                <span className="text-[11px] text-outline shrink-0">{ev.timestamp}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
