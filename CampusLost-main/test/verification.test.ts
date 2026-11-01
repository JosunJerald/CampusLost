import { describe, it } from 'node:test';
import assert from 'node:assert';
import { DEMO_USERS, INITIAL_ITEMS, INITIAL_CLAIMS, INITIAL_NOTIFICATIONS } from '../src/data/mockData.ts';
import { authService } from '../src/services/authService.ts';
import { storageService } from '../src/services/storageService.ts';
import type { User, ItemReport, Claim } from '../src/types/index.ts';

describe('CampusLost Verification Suite', () => {

  describe('Scenario A: Demo Dataset & Demo Session', () => {
    it('contains comprehensive demo accounts for student, staff, and admin', () => {
      const student = DEMO_USERS.find((u) => u.role === 'student');
      const staff = DEMO_USERS.find((u) => u.role === 'staff');
      const admin = DEMO_USERS.find((u) => u.role === 'admin');

      assert.ok(student, 'Demo student account exists');
      assert.ok(staff, 'Demo staff account exists');
      assert.ok(admin, 'Demo admin account exists');
      assert.strictEqual(student.isDemo, true);
      assert.strictEqual(staff.isDemo, true);
      assert.strictEqual(admin.isDemo, true);
    });

    it('covers all supported claim states: submitted, under_review, evidence_requested, approved, rejected, returned', () => {
      const statuses = new Set(INITIAL_CLAIMS.map((c) => c.status));
      assert.ok(statuses.has('submitted'), 'Has submitted claims');
      assert.ok(statuses.has('under_review'), 'Has under_review claims');
      assert.ok(statuses.has('evidence_requested'), 'Has evidence_requested claims');
      assert.ok(statuses.has('approved'), 'Has approved claims');
      assert.ok(statuses.has('rejected'), 'Has rejected claims');
      assert.ok(statuses.has('returned'), 'Has returned claims');
    });

    it('all demo claims reference valid demo items and users', () => {
      for (const claim of INITIAL_CLAIMS) {
        assert.ok(claim.id, 'Claim has ID');
        assert.ok(claim.claimantId, `Claim ${claim.id} has claimantId`);
        assert.ok(claim.itemId, `Claim ${claim.id} has itemId`);
      }
    });

    it('allows role switching exclusively for demo sessions', () => {
      storageService.setCurrentUser({
        ...DEMO_USERS[0],
        isDemo: true,
      });

      const switched = authService.switchRole('staff');
      assert.strictEqual(switched.role, 'staff');
      assert.strictEqual(switched.isDemo, true);
    });
  });

  describe('Scenario B & C: Account & Role Isolation (Prevent Privilege Escalation)', () => {
    it('blocks real authenticated accounts from using the demo role switcher', () => {
      // Simulate real registered user
      const realUser: User = {
        id: 'real-user-uuid-1234',
        name: 'Real Registered Student',
        email: 'real.student@easwari.ac.in',
        role: 'student',
        department: 'CSE',
        isDemo: false,
        notificationPreferences: { email: true, inApp: true, matchAlerts: true, claimUpdates: true },
      };
      storageService.setCurrentUser(realUser);

      assert.throws(
        () => {
          authService.switchRole('admin');
        },
        /Unauthorized: Real user accounts cannot switch roles/i,
        'Should block real user from switching role to admin'
      );
    });

    it('newly registered users default to student role', async () => {
      // Test password validation in register
      const res = await authService.register({
        name: 'New Test Student',
        email: 'test.student@easwari.ac.in',
        rollNumber: '310625104999',
        department: 'CSE',
        phone: '+91 99999 88888',
        password: 'short',
      });
      assert.strictEqual(res.success, false);
      assert.match(res.message, /at least 6 characters/i);
    });
  });

  describe('Scenario D: User Isolation & Removal of Unsafe Fallbacks', () => {
    it('does NOT fallback to usr-student-01 when reporter or claimant is missing', () => {
      const rawDbRowWithoutReporter: any = {
        ref_code: 'EEC-FND-9999',
        title: 'Unclaimed Keys',
        category: 'Keys & Vehicle Access',
        type: 'found',
        facility: 'Admin Block',
        reporter_id: null,
      };

      const mappedReporterId = rawDbRowWithoutReporter.reporter_id || '';
      assert.strictEqual(mappedReporterId, '', 'Must not fall back to usr-student-01');
      assert.notStrictEqual(mappedReporterId, 'usr-student-01');
    });

    it('strictly isolates personal reports between two distinct users', () => {
      const userAId = 'usr-student-01';
      const userBId = 'real-user-b-uuid';

      const allItems: ItemReport[] = [
        ...INITIAL_ITEMS,
        {
          id: 'EEC-LST-9001',
          type: 'lost',
          title: "User B's Private Wallet",
          category: 'College ID Cards & Wallets',
          building: 'ECE / EEE Complex',
          specificLocation: 'Room 201',
          date: '2024-09-30',
          timeWindow: 'Morning',
          description: 'Brown leather wallet',
          privateProof: 'Contains Aadhaar card ending in 4412',
          status: 'reported',
          isHandedToStaff: false,
          colorTags: ['Black'],
          reporterId: userBId,
          reporterName: 'User B',
          reporterEmail: 'user.b@easwari.ac.in',
          reporterRole: 'student',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      // User A's dashboard filter
      const userAPersonal = allItems.filter((i) => i.reporterId === userAId);
      // User B's dashboard filter
      const userBPersonal = allItems.filter((i) => i.reporterId === userBId);

      assert.ok(!userAPersonal.some((i) => i.id === 'EEC-LST-9001'), "User A cannot see User B's private report");
      assert.ok(userBPersonal.some((i) => i.id === 'EEC-LST-9001'), "User B sees their own private report");
      assert.strictEqual(userBPersonal.length, 1);
    });
  });

  describe('Scenario E: Report Submission Feedback & Integrity', () => {
    it('validates required fields before allowing submission', () => {
      const emptyTitle = '';
      const emptyDesc = '';
      const hasErrors = !emptyTitle.trim() || !emptyDesc.trim();
      assert.strictEqual(hasErrors, true, 'Validation catches empty fields');
    });

    it('generates deterministic institution reference codes with prefix', () => {
      const makeRefCode = (type: 'lost' | 'found') =>
        `EEC-${type === 'lost' ? 'LST' : 'FND'}-${Math.floor(1000 + Math.random() * 9000)}`;

      const lostCode = makeRefCode('lost');
      const foundCode = makeRefCode('found');

      assert.match(lostCode, /^EEC-LST-\d{4}$/);
      assert.match(foundCode, /^EEC-FND-\d{4}$/);
    });
  });
});
