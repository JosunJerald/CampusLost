import { User, UserRole, AdminInvitation } from '../types';
import { storageService } from './storageService';
import { DEMO_USERS } from '../data/mockData';
import { sha256, generateSecureAdminInviteCode } from '../utils/crypto';
import { supabase } from '../lib/supabase';

export interface AuthResponse {
  success: boolean;
  user?: User;
  message: string;
}

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const authService = {
  getCurrentUser(): User | null {
    return storageService.getCurrentUser();
  },

  async signIn(email: string, password?: string): Promise<AuthResponse> {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!trimmedEmail) {
      return {
        success: false,
        message: 'Please provide your institutional email address.',
      };
    }

    if (!trimmedPassword) {
      return {
        success: false,
        message: 'Please provide your account password.',
      };
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid email format (e.g., student@easwari.ac.in).',
      };
    }

    try {
      // 1. Attempt Supabase Auth Sign In
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      if (!error && data.user) {
        // Fetch profile details from the profiles table
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        const userObj: User = {
          id: data.user.id,
          name: profile?.full_name || data.user.user_metadata?.full_name || trimmedEmail.split('@')[0],
          email: data.user.email || trimmedEmail,
          role: (profile?.role as UserRole) || 'student',
          department: profile?.department || 'Easwari Engineering College',
          rollNumber: profile?.roll_number || '',
          phone: profile?.phone || '',
          isDemo: false,
          notificationPreferences: {
            email: true,
            inApp: true,
            matchAlerts: true,
            claimUpdates: true,
          },
        };

        storageService.setCurrentUser(userObj);
        return {
          success: true,
          user: userObj,
          message: `Welcome back, ${userObj.name}! Signed in successfully.`,
        };
      }
    } catch (err) {
      console.warn('Supabase sign-in failed, checking demo fallback:', err);
    }

    // 2. Demo fallback if user exists in DEMO_USERS or locally
    const users = DEMO_USERS.concat(storageService.getUsers().filter(u => !DEMO_USERS.some(du => du.id === u.id)));
    const found = users.find((u) => u.email.toLowerCase() === trimmedEmail);

    if (found) {
      const expectedPassword = found.demoPassword ? found.demoPassword : 'demo123';
      if (trimmedPassword === expectedPassword) {
        const demoUser: User = {
          ...found,
          isDemo: true,
        };
        storageService.setCurrentUser(demoUser);
        return {
          success: true,
          user: demoUser,
          message: `Welcome back, ${demoUser.name}! Signed in as ${demoUser.role.toUpperCase()} (Demo Mode).`,
        };
      }
    }

    return {
      success: false,
      message: 'Invalid email or password. Please check your credentials or register a new account.',
    };
  },

  async register(data: {
    name: string;
    email: string;
    rollNumber: string;
    department: string;
    phone: string;
    password?: string;
  }): Promise<AuthResponse> {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedRoll = data.rollNumber.trim();
    const trimmedPassword = (data.password || '').trim();

    if (!trimmedName || !trimmedEmail || !trimmedRoll) {
      return {
        success: false,
        message: 'Please fill in all required fields (Full Name, Institutional Email, and Roll Number).',
      };
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid institutional email address.',
      };
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      return {
        success: false,
        message: 'Password must be at least 6 characters.',
      };
    }

    try {
      // 1. Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: trimmedPassword,
        options: {
          data: {
            full_name: trimmedName,
            roll_number: trimmedRoll,
            role: 'student',
          },
        },
      });

      if (authError) {
        return {
          success: false,
          message: authError.message,
        };
      }

      if (authData.user) {
        // 2. Insert corresponding row into public.profiles
        const { error: profileError } = await supabase.from('profiles').insert([
          {
            id: authData.user.id,
            full_name: trimmedName,
            roll_number: trimmedRoll,
            department: data.department || 'Easwari Engineering College',
            role: 'student',
            phone: data.phone.trim() || null,
          },
        ]);

        if (profileError) {
          console.error('Failed to create profile row in Supabase:', profileError);
        }

        const newUser: User = {
          id: authData.user.id,
          name: trimmedName,
          email: trimmedEmail,
          role: 'student',
          department: data.department || 'Easwari Engineering College',
          rollNumber: trimmedRoll,
          phone: data.phone.trim() || '+91 98000 00000',
          isDemo: false,
          notificationPreferences: {
            email: true,
            inApp: true,
            matchAlerts: true,
            claimUpdates: true,
          },
        };

        storageService.setCurrentUser(newUser);
        return {
          success: true,
          user: newUser,
          message: 'Account registered successfully!',
        };
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      return {
        success: false,
        message: err.message || 'An unexpected error occurred during registration.',
      };
    }

    return {
      success: false,
      message: 'Failed to create user.',
    };
  },

  async registerStaff(data: {
    name: string;
    email: string;
    staffId: string;
    department: string;
    designation: string;
    password: string;
    phone?: string;
  }): Promise<AuthResponse> {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedStaffId = data.staffId.trim().toUpperCase();
    const trimmedDept = data.department.trim();
    const trimmedDesig = data.designation.trim();
    const trimmedPassword = (data.password || '').trim();

    if (!trimmedName || !trimmedEmail || !trimmedStaffId || !trimmedDept || !trimmedDesig) {
      return {
        success: false,
        message: 'Please fill in all required fields (Full Name, College Email, Staff ID, Department, and Designation).',
      };
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid institutional email address.',
      };
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      return {
        success: false,
        message: 'Password must be at least 6 characters.',
      };
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: trimmedPassword,
        options: {
          data: {
            full_name: trimmedName,
            role: 'staff',
            staff_id: trimmedStaffId,
          },
        },
      });

      if (authError) {
        return {
          success: false,
          message: authError.message,
        };
      }

      if (authData.user) {
        await supabase.from('profiles').insert([
          {
            id: authData.user.id,
            full_name: trimmedName,
            roll_number: trimmedStaffId,
            department: trimmedDept,
            role: 'staff',
            phone: (data.phone || '').trim() || null,
          },
        ]);

        const newStaff: User = {
          id: authData.user.id,
          name: trimmedName,
          email: trimmedEmail,
          role: 'staff',
          department: trimmedDept,
          staffId: trimmedStaffId,
          designation: trimmedDesig,
          phone: (data.phone || '').trim() || '+91 44 4392 3004',
          isDemo: false,
          notificationPreferences: {
            email: true,
            inApp: true,
            matchAlerts: true,
            claimUpdates: true,
          },
        };

        storageService.setCurrentUser(newStaff);
        return {
          success: true,
          user: newStaff,
          message: `Staff registration successful for ${trimmedName}!`,
        };
      }
    } catch (err: any) {
      return {
        success: false,
        message: err.message || 'Staff registration error.',
      };
    }

    return { success: false, message: 'Could not register staff member.' };
  },

  async registerAdmin(data: {
    name: string;
    email: string;
    adminId: string;
    password: string;
    inviteCode: string;
    department?: string;
  }): Promise<AuthResponse> {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedAdminId = data.adminId.trim().toUpperCase();
    const trimmedPassword = (data.password || '').trim();
    const trimmedInvite = (data.inviteCode || '').trim();

    if (!trimmedName || !trimmedEmail || !trimmedAdminId || !trimmedInvite) {
      return {
        success: false,
        message: 'Please complete all required fields including Administrator ID and Admin Invitation Code.',
      };
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid institutional email address.',
      };
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      return {
        success: false,
        message: 'Administrator password must be at least 6 characters.',
      };
    }

    const codeHash = await sha256(trimmedInvite);
    const invites = storageService.getAdminInvitations();
    const matchedInvite = invites.find((i) => i.codeHash === codeHash);

    if (!matchedInvite) {
      return {
        success: false,
        message: 'Invalid administrator invitation code.',
      };
    }

    if (matchedInvite.isUsed) {
      return {
        success: false,
        message: 'This administrator invitation code has already been consumed.',
      };
    }

    if (new Date(matchedInvite.expiresAt).getTime() < Date.now()) {
      return {
        success: false,
        message: 'This administrator invitation code has expired.',
      };
    }

    storageService.consumeAdminInvitation(codeHash, trimmedEmail);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      if (authError) {
        return { success: false, message: authError.message };
      }

      if (authData.user) {
        await supabase.from('profiles').insert([
          {
            id: authData.user.id,
            full_name: trimmedName,
            roll_number: trimmedAdminId,
            department: (data.department || '').trim() || 'Dean Office / IT Administration',
            role: 'admin',
          },
        ]);

        const newAdmin: User = {
          id: authData.user.id,
          name: trimmedName,
          email: trimmedEmail,
          role: 'admin',
          department: (data.department || '').trim() || 'Dean Office / IT Administration',
          staffId: trimmedAdminId,
          adminId: trimmedAdminId,
          designation: 'Campus Administrator',
          phone: '+91 44 4392 3000',
          isDemo: false,
          notificationPreferences: {
            email: true,
            inApp: true,
            matchAlerts: true,
            claimUpdates: true,
          },
        };

        storageService.setCurrentUser(newAdmin);
        return {
          success: true,
          user: newAdmin,
          message: `Administrator account successfully provisioned for ${trimmedName}!`,
        };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Admin registration error.' };
    }

    return { success: false, message: 'Could not complete admin registration.' };
  },

  async provisionAdminInvitation(
    adminName: string,
    label?: string
  ): Promise<{ success: boolean; inviteCode?: string; message: string }> {
    const currentUser = storageService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      return {
        success: false,
        message: 'Unauthorized: Only active administrators can provision new administrator invitations.',
      };
    }

    const inviteCode = generateSecureAdminInviteCode();
    const codeHash = await sha256(inviteCode);

    const invite: AdminInvitation = {
      id: `inv-${Date.now()}`,
      codeHash,
      createdBy: adminName,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      isUsed: false,
      label: label || 'Admin Provisioning Token',
    };

    storageService.addAdminInvitation(invite);

    return {
      success: true,
      inviteCode,
      message: 'New single-use administrator invitation code provisioned successfully.',
    };
  },

  switchRole(role: UserRole): User {
    const current = storageService.getCurrentUser();
    // Prevent real registered user accounts from obtaining staff/admin privileges via demo switcher
    if (current && current.isDemo === false) {
      throw new Error('Unauthorized: Real user accounts cannot switch roles using the demo switcher.');
    }
    const found = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
    const demoUser: User = {
      ...found,
      isDemo: true,
    };
    storageService.setCurrentUser(demoUser);
    return demoUser;
  },

  async requestPasswordReset(email: string): Promise<AuthResponse> {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      return {
        success: false,
        message: 'Please enter your institutional email address.',
      };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmed);
      if (error) {
        return { success: false, message: error.message };
      }
      return {
        success: true,
        message: 'Password reset link sent to your email address.',
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Password reset request failed.' };
    }
  },

  async resetPassword(newPass: string): Promise<AuthResponse> {
    const trimmedPass = newPass.trim();
    if (!trimmedPass || trimmedPass.length < 6) {
      return {
        success: false,
        message: 'Password must be at least 6 characters.',
      };
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: trimmedPass });
      if (error) {
        return { success: false, message: error.message };
      }
      return {
        success: true,
        message: 'Password updated successfully.',
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Password update failed.' };
    }
  },

  async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase sign out error:', e);
    }
    storageService.clearCurrentUser();
  },
};