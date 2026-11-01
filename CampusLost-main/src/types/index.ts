export type UserRole = 'student' | 'staff' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  rollNumber?: string;
  staffId?: string;
  adminId?: string;
  designation?: string;
  phone?: string;
  avatarUrl?: string;
  demoPassword?: string;
  isDemo?: boolean;
  notificationPreferences: {
    email: boolean;
    inApp: boolean;
    matchAlerts: boolean;
    claimUpdates: boolean;
  };
}

export interface AdminInvitation {
  id: string;
  codeHash: string; // SHA-256 hash of the one-time code
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  isUsed: boolean;
  usedByEmail?: string;
  usedAt?: string;
  label?: string;
}

export type ItemType = 'lost' | 'found';

export type ItemStatus =
  | 'reported'
  | 'awaiting_intake'
  | 'in_custody'
  | 'potential_match'
  | 'claim_pending'
  | 'ready_for_pickup'
  | 'returned'
  | 'cancelled';

export type ItemCategory =
  | 'Scientific Calculators & Electronics'
  | 'College ID Cards & Wallets'
  | 'Keys & Vehicle Access'
  | 'Audio Gear & Earbuds'
  | 'Textbooks & Laboratory Manuals'
  | 'Bags, Umbrellas & Bottles'
  | 'Watches & Jewelry'
  | 'Sports Equipment'
  | 'Other Belongings';

export type CampusBuilding =
  | 'Admin Block (Room 104 Custody Office)'
  | 'Mechanical Engineering Block'
  | 'ECE / EEE Complex'
  | 'Central Library & Research Hall'
  | 'Central Computing Facility (CCF)'
  | 'Civil & Architecture Block'
  | 'Auditorium 1 & 2'
  | 'Boys Hostel / Girls Hostel'
  | 'Main Sports Ground & Canteen'
  | 'Campus Bus Bay & Parking';

export interface ItemReport {
  id: string;
  type: ItemType;
  title: string;
  category: ItemCategory;
  subcategory?: string;
  brand?: string;
  colorTags: string[];
  building: CampusBuilding;
  specificLocation: string;
  date: string; // YYYY-MM-DD
  timeWindow: string;
  description: string;
  privateProof: string; // Confidential identifying detail
  imageUrl?: string;
  status: ItemStatus;
  isHandedToStaff: boolean; // For found items: physically received by staff
  custodyLocker?: string; // e.g. "Locker #14B", "Bin #08A"
  custodyStorageNotes?: string;
  reporterId: string;
  reporterName: string;
  reporterEmail: string;
  reporterRole: UserRole;
  isSuspicious?: boolean;
  moderationStatus?: 'approved' | 'flagged' | 'hidden';
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export type ClaimStatus =
  | 'submitted'
  | 'under_review'
  | 'evidence_requested'
  | 'approved'
  | 'rejected'
  | 'returned';

export interface ClaimTimelineEvent {
  status: ClaimStatus;
  title: string;
  timestamp: string;
  note: string;
  actor: string;
}

export interface Claim {
  id: string;
  itemId: string;
  itemTitle: string;
  itemCategory: string;
  itemLocation: string;
  lostReportId?: string;
  claimantId: string;
  claimantName: string;
  claimantEmail: string;
  claimantRoll: string;
  claimantDept: string;
  claimantPhone: string;
  explanation: string;
  privateEvidence: string; // Claimant's secret proof
  supportingInfo?: string;
  status: ClaimStatus;
  reviewerNotes?: string;
  decisionReason?: string;
  handoverToken?: string;
  lockerPin?: string;
  custodyLocker?: string;
  timeline: ClaimTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface MatchFactorBreakdown {
  categoryScore: number;
  locationScore: number;
  dateScore: number;
  textScore: number;
  explanations: string[];
}

export interface SmartMatch {
  id: string;
  lostItemId: string;
  foundItemId: string;
  totalScore: number; // 0-100
  factors: MatchFactorBreakdown;
  status: 'active' | 'dismissed' | 'claimed';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'match' | 'claim' | 'custody' | 'evidence' | 'system';
  linkTo?: string;
  read: boolean;
  createdAt: string;
}

export interface HandoverReceipt {
  receiptNumber: string;
  claimId: string;
  claimToken: string;
  itemId: string;
  itemTitle: string;
  itemCategory: string;
  claimantName: string;
  claimantRoll: string;
  claimantDept: string;
  staffName: string;
  staffId: string;
  custodyLocker: string;
  timestamp: string;
  physicalChecksCompleted: string[];
  isDemonstration: boolean;
}

export interface CategoryStat {
  category: ItemCategory;
  count: number;
  resolved: number;
}
