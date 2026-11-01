import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, ItemReport, Claim, NotificationItem, HandoverReceipt } from '../types';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { supabase } from '../lib/supabase';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
  items: ItemReport[];
  addItem: (item: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>) => Promise<ItemReport>;
  updateItem: (id: string, updates: Partial<ItemReport>) => void;
  deleteItem: (id: string) => void;
  claims: Claim[];
  addClaim: (claim: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>) => Promise<Claim>;
  updateClaim: (id: string, updates: Partial<Claim>, timelineNote?: string) => Promise<void>;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  receipts: HandoverReceipt[];
  addReceipt: (receipt: HandoverReceipt) => void;
  resetAllData: () => void;
  bannerNotice: string | null;
  setBannerNotice: (msg: string | null) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => storageService.getCurrentUser());
  const [items, setItems] = useState<ItemReport[]>(() => storageService.getItems());
  const [claims, setClaims] = useState<Claim[]>(() => storageService.getClaims());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => storageService.getNotifications());
  const [receipts, setReceipts] = useState<HandoverReceipt[]>(() => storageService.getReceipts());
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => storageService.getTheme());

  const setTheme = (newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
    storageService.setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // 0. Verify Java Spring Boot backend connection on mount
  useEffect(() => {
    fetch('http://localhost:8080/api/custody/health')
      .then((res) => res.json())
      .then((data) => {
        console.log('☕ Java Spring Boot Backend Connected (Port 8080):', data);
      })
      .catch(() => {
        console.warn('☕ Java Backend on http://localhost:8080 is currently standby/offline.');
      });
  }, []);

  // 1. Fetch live items from Supabase on mount
  useEffect(() => {
    async function fetchFromSupabase() {
      try {
        const { data, error } = await supabase
          .from('items')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Supabase fetch items error:', error);
          return;
        }

        if (data && data.length > 0) {
          const mappedItems: ItemReport[] = data.map((dbRow: any) => ({
            id: (dbRow.ref_code || dbRow.id) as string,
            title: dbRow.title || '',
            category: dbRow.category || 'Other Belongings',
            type: (dbRow.type as 'lost' | 'found') || 'found',
            brand: dbRow.brand || '',
            building: dbRow.facility || 'Admin Block (Room 104 Custody Office)',
            specificLocation: dbRow.specific_location || '',
            date: dbRow.incident_date || new Date().toISOString().split('T')[0],
            timeWindow: dbRow.time_window || '',
            description: dbRow.description || '',
            status: dbRow.custody_status || (dbRow.type === 'found' ? 'in_custody' : 'reported'),
            reporterId: dbRow.reporter_id || '',
            imageUrl: dbRow.image_url || undefined,
            createdAt: dbRow.created_at || new Date().toISOString(),
            updatedAt: dbRow.created_at || new Date().toISOString(),
          } as unknown as ItemReport));

          setItems(mappedItems);
        }
      } catch (err) {
        console.error('Failed to load items from Supabase:', err);
      }
    }

    fetchFromSupabase();
  }, []);

  // 2. Fetch live claims from Supabase on mount
  useEffect(() => {
    async function fetchClaimsFromSupabase() {
      try {
        const { data, error } = await supabase
          .from('claims')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Supabase fetch claims error:', error);
          return;
        }

        if (data && data.length > 0) {
          const mappedClaims: Claim[] = data.map((row: any) => ({
            ...row,
            id: row.ticket_code || row.ref_code || row.id,
            itemId: row.item_id || row.itemId,
            itemTitle: row.item_title || row.itemTitle,
            claimantId: row.claimant_id || row.claimantId || '',
            claimantName: row.claimant_name || row.claimantName || 'Student Claimant',
            descriptionProof: row.submitted_proof || row.description_proof || '',
            handoverToken: row.verification_token || row.handoverToken || undefined,
            reviewerNotes: row.officer_notes || row.reviewer_notes || row.reviewerNotes || undefined,
            status: row.status || 'submitted',
            timeline: row.timeline || [],
            createdAt: row.created_at || new Date().toISOString(),
            updatedAt: row.created_at || new Date().toISOString(),
          } as unknown as Claim));

          setClaims(mappedClaims);
        }
      } catch (err) {
        console.error('Failed to load claims from Supabase:', err);
      }
    }

    fetchClaimsFromSupabase();
  }, []);

  // 3. Supabase Auth Session Persistence & Profile Listener
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const mappedUser: User = {
            id: session.user.id,
            name: profile.full_name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: (profile.role as UserRole) || 'student',
            department: profile.department || 'Easwari Engineering College',
            rollNumber: profile.roll_number || '',
            phone: profile.phone || '',
            isDemo: false,
            notificationPreferences: {
              email: true,
              inApp: true,
              matchAlerts: true,
              claimUpdates: true,
            },
          };
          setCurrentUser(mappedUser);
          storageService.setCurrentUser(mappedUser);
        }
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const mappedUser: User = {
            id: session.user.id,
            name: profile.full_name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: (profile.role as UserRole) || 'student',
            department: profile.department || 'Easwari Engineering College',
            rollNumber: profile.roll_number || '',
            phone: profile.phone || '',
            isDemo: false,
            notificationPreferences: {
              email: true,
              inApp: true,
              matchAlerts: true,
              claimUpdates: true,
            },
          };
          setCurrentUser(mappedUser);
          storageService.setCurrentUser(mappedUser);
        }
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        storageService.clearCurrentUser();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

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

  const addItem = async (itemData: Omit<ItemReport, 'id' | 'createdAt' | 'updatedAt'>): Promise<ItemReport> => {
    if (!currentUser) {
      throw new Error('Authentication required: Please sign in to submit a report.');
    }
    const now = new Date().toISOString();
    const id = `EEC-${itemData.type === 'lost' ? 'LST' : 'FND'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newItem: ItemReport = {
      ...itemData,
      id,
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      reporterEmail: currentUser.email,
      reporterRole: currentUser.role,
      createdAt: now,
      updatedAt: now,
    };

    // If connected to Supabase and not a pure local demo user, persist to Supabase and await result
    if (!currentUser.isDemo) {
      const { error } = await supabase
        .from('items')
        .insert([
          {
            ref_code: newItem.id,
            title: newItem.title,
            category: newItem.category,
            type: newItem.type,
            brand: newItem.brand || null,
            facility: newItem.building,
            specific_location: newItem.specificLocation,
            incident_date: newItem.date,
            time_window: newItem.timeWindow,
            description: newItem.description,
            secret_proof: newItem.privateProof || null,
            custody_status: newItem.status,
            reporter_id: currentUser.id,
            image_url: (newItem as any).imageUrl || null,
          },
        ]);

      if (error) {
        console.error('Error inserting item to Supabase:', error);
        throw new Error(error.message || 'Failed to publish item report to Supabase.');
      }
    }

    setItems((prev) => [newItem, ...prev]);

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

    // Build payload matching real database columns only
    const dbPayload: Record<string, any> = {};
    if (updates.status !== undefined) dbPayload.custody_status = updates.status;
    if (updates.title !== undefined) dbPayload.title = updates.title;
    if (updates.description !== undefined) dbPayload.description = updates.description;
    if (updates.building !== undefined) dbPayload.facility = updates.building;
    if (updates.specificLocation !== undefined) dbPayload.specific_location = updates.specificLocation;

    if (Object.keys(dbPayload).length > 0) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\$/i.test(id);
      const query = isUuid
        ? supabase.from('items').update(dbPayload).eq('id', id)
        : supabase.from('items').update(dbPayload).eq('ref_code', id);

      query.then(({ error }) => {
        if (error) {
          console.error('Error updating item in Supabase:', error.message || error);
        } else {
          console.log(`✅ Item ${id} updated in Supabase!`);
        }
      });
    }
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\$/i.test(id);
    const query = isUuid
      ? supabase.from('items').delete().eq('id', id)
      : supabase.from('items').delete().eq('ref_code', id);

    query.then(({ error }) => {
      if (error) {
        console.error('Error deleting item from Supabase:', error);
      } else {
        console.log(`✅ Item ${id} successfully deleted from Supabase!`);
      }
    });
  };

  const addClaim = async (claimData: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'timeline'>): Promise<Claim> => {
    if (!currentUser) {
      throw new Error('Authentication required: Please sign in to submit an ownership claim.');
    }
    const now = new Date().toISOString();
    const id = `EEC-CLM-${Math.floor(7000 + Math.random() * 2000)}`;
    const newClaim: Claim = {
      ...claimData,
      id,
      claimantId: currentUser.id,
      claimantName: currentUser.name,
      claimantEmail: currentUser.email,
      claimantRoll: currentUser.rollNumber || '',
      timeline: [
        {
          status: 'submitted',
          title: 'Claim Submitted by Student',
          timestamp: now,
          note: 'Initial ownership verification proof logged. Awaiting staff custody inspection.',
          actor: currentUser.name || 'Student',
        },
      ],
      createdAt: now,
      updatedAt: now,
    } as Claim;

    // Persist claim directly to Supabase matching real table columns if not demo
    if (!currentUser.isDemo) {
      const payload: any = {
        ticket_code: newClaim.id,
        item_id: newClaim.itemId,
        item_title: (newClaim as any).itemTitle || null,
        claimant_id: currentUser.id,
        claimant_name: currentUser.name || null,
        submitted_proof: (newClaim as any).descriptionProof || (newClaim as any).privateEvidence || '',
        contact_email: currentUser.email || null,
        contact_phone: currentUser.phone || null,
        student_id_number: currentUser.rollNumber || null,
        status: (newClaim as any).status || 'submitted',
      };

      const { error } = await supabase.from('claims').insert([payload]);
      if (error) {
        console.error('Error saving claim to Supabase:', error);
        throw new Error(error.message || 'Failed to submit ownership claim to Supabase.');
      }
    }

    setClaims((prev) => [newClaim, ...prev]);
    updateItem(claimData.itemId, { status: 'claim_pending' });

    const staffNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: 'usr-staff-01',
      title: 'New Ownership Claim Submitted',
      message: `Claim ${id} submitted for "${(claimData as any).itemTitle || 'Item'}" by ${currentUser.name}.`,
      type: 'claim',
      linkTo: '/staff',
      read: false,
      createdAt: now,
    };
    setNotifications((prev) => [staffNotif, ...prev]);

    return newClaim;
  };

  const updateClaim = async (id: string, updates: Partial<Claim>, timelineNote?: string) => {
    const now = new Date().toISOString();
    let generatedToken = (updates as any).handoverToken;

    // Securely invoke Java Spring Boot backend on Port 8080 when approving claim
    if (updates.status === 'approved') {
      try {
        const javaRes = await fetch('http://localhost:8080/api/custody/generate-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        if (javaRes.ok) {
          const javaData = await javaRes.json();
          if (javaData?.token) {
            generatedToken = javaData.token;
            console.log('✅ Verification token issued by Java Spring Boot backend (port 8080):', generatedToken);
          }
        }
      } catch (err) {
        console.warn('Java backend offline on port 8080, falling back to local generator:', err);
        if (!generatedToken) {
          generatedToken = `${Math.floor(1000 + Math.random() * 9000)}-AUTH`;
        }
      }
    }

    const finalUpdates: Partial<Claim> = {
      ...updates,
      ...(generatedToken ? { handoverToken: generatedToken } : {}),
    };

    let updatedClaimObj: Claim | null = null;

    setClaims((prev) =>
      prev.map((claim) => {
        if (claim.id === id) {
          const updatedTimeline = [...claim.timeline];
          if (timelineNote && finalUpdates.status) {
            let title = 'Claim Status Updated';
            if (finalUpdates.status === 'under_review') title = 'Under Staff Physical Review';
            if (finalUpdates.status === 'evidence_requested') title = 'Additional Identifying Evidence Requested';
            if (finalUpdates.status === 'approved') title = 'Claim Verified & Approved for Pickup';
            if (finalUpdates.status === 'rejected') title = 'Claim Decision: Declined';
            if (finalUpdates.status === 'returned') title = 'Handover Completed & Item Returned';

            updatedTimeline.push({
              status: finalUpdates.status,
              title,
              timestamp: now,
              note: timelineNote,
              actor: currentUser ? currentUser.name : 'System Custody',
            });
          }

          const updatedClaim = {
            ...claim,
            ...finalUpdates,
            timeline: updatedTimeline,
            updatedAt: now,
          };

          updatedClaimObj = updatedClaim;

          if (finalUpdates.status === 'approved') {
            updateItem(claim.itemId, { status: 'ready_for_pickup' });
            const notif: NotificationItem = {
              id: `notif-${Date.now()}`,
              userId: (claim as any).claimantId || 'usr-student-01',
              title: 'Claim Approved — Token Issued',
              message: `Your claim ${claim.id} has been approved. Verification Token: ${generatedToken || claim.handoverToken || 'Issued'}. Visit Room 104 Admin Block.`,
              type: 'claim',
              linkTo: '/claims',
              read: false,
              createdAt: now,
            };
            setNotifications((p) => [notif, ...p]);
          }

          if (finalUpdates.status === 'returned') {
            updateItem(claim.itemId, { status: 'returned' });
            if ((claim as any).lostReportId) {
              updateItem((claim as any).lostReportId, { status: 'returned' });
            }
          }

          return updatedClaim;
        }
        return claim;
      })
    );

    // Sync only existing SQL columns to Supabase
    const dbPayload: Record<string, any> = {};

    if (finalUpdates.status !== undefined) {
      dbPayload.status = finalUpdates.status;
    }
    if (generatedToken !== undefined || (finalUpdates as any).handoverToken !== undefined) {
      dbPayload.verification_token = generatedToken || (finalUpdates as any).handoverToken;
    }
    if ((finalUpdates as any).reviewerNotes !== undefined) {
      dbPayload.officer_notes = (finalUpdates as any).reviewerNotes;
    }
    if ((finalUpdates as any).privateEvidence !== undefined) {
      dbPayload.submitted_proof = (finalUpdates as any).privateEvidence;
    }

    if (Object.keys(dbPayload).length > 0) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\$/i.test(id);
      const query = isUuid
        ? supabase.from('claims').update(dbPayload).eq('id', id)
        : supabase.from('claims').update(dbPayload).eq('ticket_code', id);

      query.then(({ error }) => {
        if (error) {
          console.error('Error updating claim in Supabase:', error.message || error);
        } else {
          console.log(`✅ Claim ${id} updated in Supabase!`);
        }
      });
    }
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

  const logout = async () => {
    await authService.signOut();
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
        theme,
        setTheme,
        toggleTheme,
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