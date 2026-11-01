-- ==============================================================================
-- CampusLost — Row Level Security (RLS) & Role-Based Access Control Policies
-- Migration: 20241027_security_and_roles_rls.sql
-- Description: Enforces database-level isolation and role-based permissions
--              for profiles, items, and ownership claims.
-- ==============================================================================

-- 1. PROFILES TABLE: Row Level Security & Column Protection
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;

-- Helper function to retrieve the authenticated user's role securely
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Policy: Users can view their own profile; Staff and Admin can view all profiles
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
CREATE POLICY "profiles_select_policy"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR public.current_user_role() IN ('staff', 'admin')
  );

-- Policy: Authenticated users can insert their own profile on registration
DROP POLICY IF EXISTS "profiles_insert_policy" ON public.profiles;
CREATE POLICY "profiles_insert_policy"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    id = auth.uid()
    -- Ensure newly registered users cannot self-assign staff or admin roles
    AND (role = 'student' OR public.current_user_role() = 'admin')
  );

-- Policy: Users can update their own profile; prevent role privilege escalation
DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
CREATE POLICY "profiles_update_policy"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid()
    OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    -- Only campus administrators can elevate user roles
    (id = auth.uid() AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))
    OR public.current_user_role() = 'admin'
  );


-- 2. ITEMS TABLE: Public Campus Listings & Ownership Protection
ALTER TABLE IF EXISTS public.items ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone (authenticated or public directory visitors) can view active items
DROP POLICY IF EXISTS "items_select_public_policy" ON public.items;
CREATE POLICY "items_select_public_policy"
  ON public.items
  FOR SELECT
  USING (
    custody_status != 'cancelled'
    OR reporter_id = auth.uid()
    OR public.current_user_role() IN ('staff', 'admin')
  );

-- Policy: Authenticated campus members can submit property reports
DROP POLICY IF EXISTS "items_insert_authenticated_policy" ON public.items;
CREATE POLICY "items_insert_authenticated_policy"
  ON public.items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    reporter_id = auth.uid()
  );

-- Policy: Reporters can update their own reports; Staff and Admin can manage custody
DROP POLICY IF EXISTS "items_update_policy" ON public.items;
CREATE POLICY "items_update_policy"
  ON public.items
  FOR UPDATE
  TO authenticated
  USING (
    reporter_id = auth.uid()
    OR public.current_user_role() IN ('staff', 'admin')
  )
  WITH CHECK (
    reporter_id = auth.uid()
    OR public.current_user_role() IN ('staff', 'admin')
  );

-- Policy: Only reporters or administrators can delete items
DROP POLICY IF EXISTS "items_delete_policy" ON public.items;
CREATE POLICY "items_delete_policy"
  ON public.items
  FOR DELETE
  TO authenticated
  USING (
    reporter_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );


-- 3. CLAIMS TABLE: Strict Anti-Fraud Ownership Isolation
ALTER TABLE IF EXISTS public.claims ENABLE ROW LEVEL SECURITY;

-- Policy: Students can ONLY view their own claims; Staff and Admin can inspect all claims
DROP POLICY IF EXISTS "claims_select_isolated_policy" ON public.claims;
CREATE POLICY "claims_select_isolated_policy"
  ON public.claims
  FOR SELECT
  TO authenticated
  USING (
    claimant_id = auth.uid()
    OR public.current_user_role() IN ('staff', 'admin')
  );

-- Policy: Authenticated students can insert ownership claims for themselves
DROP POLICY IF EXISTS "claims_insert_policy" ON public.claims;
CREATE POLICY "claims_insert_policy"
  ON public.claims
  FOR INSERT
  TO authenticated
  WITH CHECK (
    claimant_id = auth.uid()
  );

-- Policy: Claimants can update their submitted claims (e.g., additional evidence); Staff can update status & review notes
DROP POLICY IF EXISTS "claims_update_policy" ON public.claims;
CREATE POLICY "claims_update_policy"
  ON public.claims
  FOR UPDATE
  TO authenticated
  USING (
    claimant_id = auth.uid()
    OR public.current_user_role() IN ('staff', 'admin')
  )
  WITH CHECK (
    (claimant_id = auth.uid() AND status = (SELECT c.status FROM public.claims c WHERE c.id = claims.id))
    OR public.current_user_role() IN ('staff', 'admin')
  );

-- Grant appropriate table privileges
GRANT SELECT, INSERT, UPDATE, DELETE ON public.items TO authenticated;
GRANT SELECT ON public.items TO anon;
GRANT SELECT, INSERT, UPDATE ON public.claims TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
