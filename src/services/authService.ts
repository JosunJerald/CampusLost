import { User, UserRole, AdminInvitation } from '../types';
import { storageService } from './storageService';
import { DEMO_USERS } from '../data/mockData';
import { sha256, generateSecureAdminInviteCode } from '../utils/crypto';

export interface AuthResponse {
  success: boolean;
  user?: User;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const authService = {
  getCurrentUser(): User | null {
    return storageService.getCurrentUser();
  },

  signIn(email: string, password?: string): AuthResponse {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    // 1. Validate required fields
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

    // 2. Validate email format
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid email format (e.g., student@easwari.ac.in).',
      };
    }

    // 3. Check for registered or demo user
    const users = storageService.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === trimmedEmail);

    if (!found) {
      return {
        success: false,
        message: `No demonstration account found with email "${trimmedEmail}". Please check your email, use a quick demo account, or register a new demonstration account.`,
      };
    }

    // 4. Verify password against stored demoPassword (fallback to 'demo123' ONLY when account has no saved password)
    const expectedPassword = found.demoPassword ? found.demoPassword : 'demo123';
    if (trimmedPassword !== expectedPassword) {
      return {
        success: false,
        message: 'Incorrect demonstration password. Please check your password or use password reset.',
      };
    }

    // 5. Establish authenticated session in localStorage
    storageService.setCurrentUser(found);
    return {
      success: true,
      user: found,
      message: `Welcome back, ${found.name}! Signed in as ${found.role.toUpperCase()} (Demo Mode).`,
    };
  },

  register(data: {
    name: string;
    email: string;
    rollNumber: string;
    department: string;
    phone: string;
    password?: string;
  }): AuthResponse {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedRoll = data.rollNumber.trim();
    const trimmedPassword = (data.password || '').trim();

    // Validate required fields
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
        message: 'Demonstration password must be at least 6 characters.',
      };
    }

    const users = storageService.getUsers();
    const existing = users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (existing) {
      return {
        success: false,
        message: 'An account with this institutional email already exists. Please sign in.',
      };
    }

    const newUser: User = {
      id: `usr-reg-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: 'student',
      department: data.department || 'Easwari Engineering College',
      rollNumber: trimmedRoll,
      phone: data.phone.trim() || '+91 98000 00000',
      demoPassword: trimmedPassword,
      notificationPreferences: {
        email: true,
        inApp: true,
        matchAlerts: true,
        claimUpdates: true,
      },
    };

    const updated = [...users, newUser];
    storageService.saveUsers(updated);
    storageService.setCurrentUser(newUser);

    return {
      success: true,
      user: newUser,
      message: 'Registration successful! Demonstration account created and signed in.',
    };
  },

  registerStaff(data: {
    name: string;
    email: string;
    staffId: string;
    department: string;
    designation: string;
    password: string;
    phone?: string;
  }): AuthResponse {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedStaffId = data.staffId.trim().toUpperCase();
    const trimmedDept = data.department.trim();
    const trimmedDesig = data.designation.trim();
    const trimmedPassword = (data.password || '').trim();

    // 1. Required fields
    if (!trimmedName || !trimmedEmail || !trimmedStaffId || !trimmedDept || !trimmedDesig) {
      return {
        success: false,
        message: 'Please fill in all required fields (Full Name, College Email, Staff ID, Department, and Designation).',
      };
    }

    // 2. Email format
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid institutional email address.',
      };
    }

    // 3. Password length
    if (!trimmedPassword || trimmedPassword.length < 6) {
      return {
        success: false,
        message: 'Demonstration password must be at least 6 characters.',
      };
    }

    // 4. Duplicate checks
    const users = storageService.getUsers();
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return {
        success: false,
        message: 'An account with this institutional email already exists. Please sign in.',
      };
    }

    if (users.some((u) => u.staffId && u.staffId.toUpperCase() === trimmedStaffId)) {
      return {
        success: false,
        message: `An account with Staff ID "${trimmedStaffId}" is already registered. Please verify your employee ID.`,
      };
    }

    // 5. Create Staff User
    const newStaff: User = {
      id: `usr-staff-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: 'staff',
      department: trimmedDept || 'Campus Security & Property Custody Division',
      staffId: trimmedStaffId,
      designation: trimmedDesig,
      phone: (data.phone || '').trim() || '+91 44 4392 3004',
      demoPassword: trimmedPassword,
      notificationPreferences: {
        email: true,
        inApp: true,
        matchAlerts: true,
        claimUpdates: true,
      },
    };

    const updated = [...users, newStaff];
    storageService.saveUsers(updated);

    return {
      success: true,
      user: newStaff,
      message: `Staff registration successful! Demonstration custody account created for ${trimmedName}. You can now sign in with your credentials.`,
    };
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

    // 1. Required fields
    if (!trimmedName || !trimmedEmail || !trimmedAdminId || !trimmedInvite) {
      return {
        success: false,
        message: 'Please complete all required fields including Administrator ID and Admin Invitation Code.',
      };
    }

    // 2. Email format
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      return {
        success: false,
        message: 'Please enter a valid institutional email address.',
      };
    }

    // 3. Password length
    if (!trimmedPassword || trimmedPassword.length < 6) {
      return {
        success: false,
        message: 'Administrator password must be at least 6 characters.',
      };
    }

    // 4. Duplicate checks
    const users = storageService.getUsers();
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return {
        success: false,
        message: 'An account with this institutional email already exists. Please sign in.',
      };
    }

    if (users.some((u) => (u.adminId && u.adminId.toUpperCase() === trimmedAdminId) || (u.staffId && u.staffId.toUpperCase() === trimmedAdminId))) {
      return {
        success: false,
        message: `An account with Administrator ID "${trimmedAdminId}" is already registered.`,
      };
    }

    // 5. Cryptographic Invitation Code Validation (SHA-256 verification without plaintext secret in code or storage)
    const codeHash = await sha256(trimmedInvite);
    const invites = storageService.getAdminInvitations();
    const matchedInvite = invites.find((i) => i.codeHash === codeHash);

    if (!matchedInvite) {
      return {
        success: false,
        message: 'Invalid administrator invitation code. Administrator provisioning requires a verified invitation token issued by the Dean / IT Administration.',
      };
    }

    if (matchedInvite.isUsed) {
      return {
        success: false,
        message: 'This administrator invitation code has already been consumed and cannot be reused.',
      };
    }

    if (new Date(matchedInvite.expiresAt).getTime() < Date.now()) {
      return {
        success: false,
        message: 'This administrator invitation code has expired. Please request a new invitation from the Dean’s Office.',
      };
    }

    // 6. Consume invitation token
    storageService.consumeAdminInvitation(codeHash, trimmedEmail);

    // 7. Create Admin User
    const newAdmin: User = {
      id: `usr-admin-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: 'admin',
      department: (data.department || '').trim() || 'Dean Office / IT Administration',
      staffId: trimmedAdminId,
      adminId: trimmedAdminId,
      designation: 'Campus Administrator',
      phone: '+91 44 4392 3000',
      demoPassword: trimmedPassword,
      notificationPreferences: {
        email: true,
        inApp: true,
        matchAlerts: true,
        claimUpdates: true,
      },
    };

    const updated = [...users, newAdmin];
    storageService.saveUsers(updated);

    return {
      success: true,
      user: newAdmin,
      message: `Administrator account successfully provisioned for ${trimmedName}! Please sign in to access the Admin Console.`,
    };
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
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days validity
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
    const users = storageService.getUsers();
    const found = users.find((u) => u.role === role) || DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
    storageService.setCurrentUser(found);
    return found;
  },

  requestPasswordReset(email: string): AuthResponse {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      return {
        success: false,
        message: 'Please enter your institutional email address.',
      };
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      return {
        success: false,
        message: 'Please enter a valid institutional email address format.',
      };
    }

    const users = storageService.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === trimmed);
    if (!found) {
      return {
        success: false,
        message: `No demonstration account registered with "${trimmed}". Please verify your email or register a new demo account.`,
      };
    }

    return {
      success: true,
      message: `Password reset simulation: Verified demonstration account for ${found.name}. Because CampusLost is a frontend-only project with no backend mail server, you can set your new password directly below.`,
    };
  },

  resetPassword(email: string, newPass: string): AuthResponse {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = newPass.trim();

    if (!trimmedEmail) {
      return {
        success: false,
        message: 'Institutional email address is required.',
      };
    }

    if (!trimmedPass || trimmedPass.length < 6) {
      return {
        success: false,
        message: 'New demonstration password must be at least 6 characters.',
      };
    }

    const users = storageService.getUsers();
    const index = users.findIndex((u) => u.email.toLowerCase() === trimmedEmail);
    if (index === -1) {
      return {
        success: false,
        message: `Account "${trimmedEmail}" not found. Password could not be updated.`,
      };
    }

    users[index] = {
      ...users[index],
      demoPassword: trimmedPass,
    };
    storageService.saveUsers(users);

    // If currently signed in as this user, update active session
    const current = storageService.getCurrentUser();
    if (current && current.email.toLowerCase() === trimmedEmail) {
      storageService.setCurrentUser({ ...current, demoPassword: trimmedPass });
    }

    return {
      success: true,
      message: `Simulated password updated for ${trimmedEmail}! You can now sign in using your new credentials.`,
    };
  },

  signOut(): void {
    storageService.clearCurrentUser();
  },
};
