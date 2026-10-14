import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, ItemReport, Claim, NotificationItem, HandoverReceipt } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
  items: ItemReport[];
  addItem: (item: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>) => ItemReport;
  updateItem: (id: string, updates: Partial<ItemReport>) => void;
  deleteItem: (id: string) => void;
  claims: Claim[];
  addClaim: (claim: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>) => Claim;
  updateClaim: (id: string, updates: Partial<Claim>, timelineNote?: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  receipts: HandoverReceipt[];
  addReceipt: (receipt: HandoverReceipt) => void;
  resetAllData: () => void;
  bannerNotice: string | null;
  setBannerNotice: (msg: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => storageService.getCurrentUser());
  const [items, setItems] = useState<ItemReport[]>(() => storageService.getItems());
  const [claims, setClaims] = useState<Claim[]>(() => storageService.getClaims());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => storageService.getNotifications());
  const [receipts, setReceipts] = useState<HandoverReceipt[]>(() => storageService.getReceipts());
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  useEffect(() => {
    storageService.saveItems(items);
  }, [items]);

  useEffect(() => {
    storageService.saveClaims(claims);
  }, [claims]);

  useEffect(() => {
    storageService.saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    storageService.saveReceipts(receipts);
  }, [receipts]);

  const switchRole = (role: UserRole) => {
    const updated = authService.switchRole(role);
    setCurrentUser(updated);
  };

  const addItem = (itemData: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>): ItemReport => {
    const now = new Date().toISOString();
    const id = `${itemData.type === 'lost' ? 'LST' : 'FND'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newItem: ItemReport = {
      ...itemData,
      id,
      createdAt: now,
      updatedAt: now,
    };

    const updated = [newItem, ...items];
    setItems(updated);

    // If a found item is added, notify relevant student if category/building aligns
    if (newItem.type === 'found') {
      const matchCandidate = items.find(
        (i) => i.type === 'lost' && i.category === newItem.category && i.building === newItem.building
      );
      if (matchCandidate) {
        const notif: NotificationItem = {
          id: `notif-${Date.now()}`,
          userId: matchCandidate.reporterId,
          title: 'Potential Smart Match Detected',
          message: `A candidate matching "${matchCandidate.title}" was just reported at ${newItem.building}.`,
          type: 'match',
          linkTo: '/smart-match',
          read: false,
          createdAt: now,
        };
        setNotifications((prev) => [notif, ...prev]);
      }
    }

    return newItem;
  };

  const updateItem = (id: string, updates: Partial<ItemReport>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item))
    );
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const addClaim = (claimData: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>): Claim => {
    const now = new Date().toISOString();
    const id = `EEC-CLM-${Math.floor(7000 + Math.random() * 2000)}`;
    const newClaim: Claim = {
      ...claimData,
      id,
      timeline: [
        {
          status: 'submitted',
          title: 'Claim Submitted by Student',
          timestamp: now,
          note: 'Initial ownership verification proof logged. Awaiting staff custody inspection.',
          actor: claimData.claimantName,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setClaims((prev) => [newClaim, ...prev]);

    // Update item status to claim_pending
    updateItem(claimData.itemId, { status: 'claim_pending' });

    // Send notification to staff
    const staffNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: 'usr-staff-01',
      title: 'New Ownership Claim Submitted',
      message: `Claim ${id} submitted for "${claimData.itemTitle}" by ${claimData.claimantName}.`,
      type: 'claim',
      linkTo: '/staff/claim-review',
      read: false,
      createdAt: now,
    };
    setNotifications((prev) => [staffNotif, ...prev]);

    return newClaim;
  };

  const updateClaim = (id: string, updates: Partial<Claim>, timelineNote?: string) => {
    const now = new Date().toISOString();
    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id === id) {
          const updatedTimeline = [...claim.timeline];
          if (timelineNote && updates.status) {
            let title = 'Claim Status Updated';
            if (updates.status === 'under_review') title = 'Under Staff Physical Review';
            if (updates.status === 'evidence_requested') title = 'Additional Identifying Evidence Requested';
            if (updates.status === 'approved') title = 'Claim Verified & Approved for Pickup';
            if (updates.status === 'rejected') title = 'Claim Decision: Declined';
            if (updates.status === 'returned') title = 'Handover Completed & Item Returned';

            updatedTimeline.push({
              status: updates.status,
              title,
              timestamp: now,
              note: timelineNote,
              actor: currentUser ? currentUser.name : 'System Custody',
            });
          }

          const updatedClaim = {
            ...claim,
            ...updates,
            timeline: updatedTimeline,
            updatedAt: now,
          };

          // If claim approved, update item to ready_for_pickup
          if (updates.status === 'approved') {
            updateItem(claim.itemId, { status: 'ready_for_pickup' });
            // Notify claimant
            const notif: NotificationItem = {
              id: `notif-${Date.now()}`,
              userId: claim.claimantId,
              title: 'Claim Approved — Token Issued',
              message: `Your claim ${claim.id} has been approved. Token: ${updates.handoverToken || '7729-AUTH'}. Visit Room 104 Admin Block.`,
              type: 'claim',
              linkTo: '/claims',
              read: false,
              createdAt: now,
            };
            setNotifications((p) => [notif, ...p]);
          }

          // If claim returned, update item to returned
          if (updates.status === 'returned') {
            updateItem(claim.itemId, { status: 'returned' });
            if (claim.lostReportId) {
              updateItem(claim.lostReportId, { status: 'returned' });
            }
          }

          return updatedClaim;
        }
        return claim;
      })
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addReceipt = (receipt: HandoverReceipt) => {
    setReceipts((prev) => [receipt, ...prev]);
  };

  const logout = () => {
    authService.signOut();
    setCurrentUser(null);
  };

  const resetAllData = () => {
    storageService.resetToDefaultData();
    setCurrentUser(storageService.getCurrentUser());
    setItems(storageService.getItems());
    setClaims(storageService.getClaims());
    setNotifications(storageService.getNotifications());
    setReceipts(storageService.getReceipts());
    setBannerNotice('Demonstration data has been successfully reset to baseline campus defaults.');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        logout,
        items,
        addItem,
        updateItem,
        deleteItem,
        claims,
        addClaim,
        updateClaim,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        receipts,
        addReceipt,
        resetAllData,
        bannerNotice,
        setBannerNotice,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
