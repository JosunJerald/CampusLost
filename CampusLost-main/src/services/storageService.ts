import { User, ItemReport, Claim, NotificationItem, HandoverReceipt, AdminInvitation } from '../types';
import { DEMO_USERS, INITIAL_ITEMS, INITIAL_CLAIMS, INITIAL_NOTIFICATIONS } from '../data/mockData';

const STORAGE_KEYS = {
  USERS: 'campuslost_users_v1',
  CURRENT_USER: 'campuslost_current_user_v1',
  ITEMS: 'campuslost_items_v1',
  CLAIMS: 'campuslost_claims_v1',
  NOTIFICATIONS: 'campuslost_notifications_v1',
  RECEIPTS: 'campuslost_receipts_v1',
  ADMIN_INVITATIONS: 'campuslost_admin_invitations_v1',
  THEME_MODE: 'campuslost_theme_mode_v1',
};

export const storageService = {
  getTheme(): 'light' | 'dark' {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME_MODE);
    if (raw === 'dark' || raw === 'light') {
      return raw;
    }
    return 'light'; // Default to Light Mode as required
  },

  setTheme(theme: 'light' | 'dark'): void {
    localStorage.setItem(STORAGE_KEYS.THEME_MODE, theme);
  },
  getUsers(): User[] {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEMO_USERS));
      return DEMO_USERS;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_USERS;
    } catch {
      return DEMO_USERS;
    }
  },

  saveUsers(users: User[]): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.id && parsed.role) {
        return parsed as User;
      }
      return null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user: User | null): void {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }
  },

  clearCurrentUser(): void {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  getItems(): ItemReport[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ITEMS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(INITIAL_ITEMS));
      return INITIAL_ITEMS;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_ITEMS;
    } catch {
      return INITIAL_ITEMS;
    }
  },

  saveItems(items: ItemReport[]): void {
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
  },

  getClaims(): Claim[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CLAIMS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(INITIAL_CLAIMS));
      return INITIAL_CLAIMS;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_CLAIMS;
    } catch {
      return INITIAL_CLAIMS;
    }
  },

  saveClaims(claims: Claim[]): void {
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(claims));
  },

  getNotifications(): NotificationItem[] {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  },

  saveNotifications(notifs: NotificationItem[]): void {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  },

  getReceipts(): HandoverReceipt[] {
    const raw = localStorage.getItem(STORAGE_KEYS.RECEIPTS);
    if (!raw) {
      const initialReceipt: HandoverReceipt = {
        receiptNumber: 'RCP-EEC-2024-9912',
        claimId: 'EEC-CLM-7729',
        claimToken: '7729-AUTH',
        itemId: 'FND-8841',
        itemTitle: 'Casio fx-991CW Calculator',
        itemCategory: 'Scientific Calculators & Electronics',
        claimantName: 'Aditya R.',
        claimantRoll: '310622104018',
        claimantDept: 'Dept of CSE, Year III',
        staffName: 'P. Sundaram (Sr. Custody Guard)',
        staffId: 'EEC-SEC-404',
        custodyLocker: 'Locker #14B',
        timestamp: '2024-09-28T14:15:00Z',
        physicalChecksCompleted: [
          'Claimant physical presence verified with EEC Student RFID Card',
          'Confidential identifier verified (Blue robotics sticker on battery compartment)',
          'Physical custody item handed over and signed in local terminal log',
        ],
        isDemonstration: true,
      };
      localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify([initialReceipt]));
      return [initialReceipt];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveReceipts(receipts: HandoverReceipt[]): void {
    localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(receipts));
  },

  getAdminInvitations(): AdminInvitation[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_INVITATIONS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAdminInvitations(invites: AdminInvitation[]): void {
    localStorage.setItem(STORAGE_KEYS.ADMIN_INVITATIONS, JSON.stringify(invites));
  },

  addAdminInvitation(invite: AdminInvitation): void {
    const current = this.getAdminInvitations();
    this.saveAdminInvitations([invite, ...current]);
  },

  consumeAdminInvitation(codeHash: string, email: string): boolean {
    const invites = this.getAdminInvitations();
    const index = invites.findIndex((i) => i.codeHash === codeHash && !i.isUsed);
    if (index === -1) return false;
    invites[index] = {
      ...invites[index],
      isUsed: true,
      usedByEmail: email,
      usedAt: new Date().toISOString(),
    };
    this.saveAdminInvitations(invites);
    return true;
  },

  resetToDefaultData(): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEMO_USERS));
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(INITIAL_ITEMS));
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(INITIAL_CLAIMS));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.removeItem(STORAGE_KEYS.RECEIPTS);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_INVITATIONS);
  },
};
