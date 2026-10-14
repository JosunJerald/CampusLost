import { User, UserRole } from '../types';
import { storageService } from './storageService';
import { DEMO_USERS } from '../data/mockData';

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
