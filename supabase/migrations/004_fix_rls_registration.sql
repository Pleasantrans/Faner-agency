-- ============================================================================
-- FIX RLS POLICIES POU PÈMÈT ENSKRIPSYON NOUVO ITILIZATÈ
-- ============================================================================
-- Pwoblèm: RLS policies bloke kreyasyon workspace/user pandan enskripsyon
-- Solisyon: Ajoute policies pou pèmèt authenticated users kreye workspace yo
-- ============================================================================

-- Drop existing policies ki twò strict
DROP POLICY IF EXISTS "workspace_access" ON public.workspaces;
DROP POLICY IF EXISTS "user_access" ON public.users;

-- ============================================================================
-- USERS TABLE - POLICIES AMELYORE
-- ============================================================================

-- Policy 1: Super Admin ka wè/modifye tout users
CREATE POLICY "super_admin_full_access_users"
ON public.users
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

-- Policy 2: User ka wè pwòp done yo
CREATE POLICY "users_read_own"
ON public.users
FOR SELECT
TO authenticated
USING (id = auth.uid());

-- Policy 3: User ka kreye pwòp done yo (pou enskripsyon)
CREATE POLICY "users_insert_own"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

-- Policy 4: User ka modifye pwòp done yo
CREATE POLICY "users_update_own"
ON public.users
FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- ============================================================================
-- WORKSPACES TABLE - POLICIES AMELYORE
-- ============================================================================

-- Policy 1: Super Admin ka wè/modifye tout workspaces
CREATE POLICY "super_admin_full_access_workspaces"
ON public.workspaces
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

-- Policy 2: Owner ka wè workspace li
CREATE POLICY "workspace_owner_read"
ON public.workspaces
FOR SELECT
TO authenticated
USING (owner_user_id = auth.uid());

-- Policy 3: Authenticated user ka kreye workspace (pou enskripsyon)
CREATE POLICY "workspace_insert_authenticated"
ON public.workspaces
FOR INSERT
TO authenticated
WITH CHECK (owner_user_id = auth.uid());

-- Policy 4: Owner ka modifye workspace li
CREATE POLICY "workspace_owner_update"
ON public.workspaces
FOR UPDATE
TO authenticated
USING (owner_user_id = auth.uid())
WITH CHECK (owner_user_id = auth.uid());

-- Policy 5: Members ka wè workspace yo (based on workspace_id)
CREATE POLICY "workspace_member_read"
ON public.workspaces
FOR SELECT
TO authenticated
USING (
  id IN (
    SELECT workspace_id 
    FROM public.users 
    WHERE id = auth.uid()
  )
);

-- ============================================================================
-- PRODUCTS TABLE - FIX RLS
-- ============================================================================

-- Drop existing
DROP POLICY IF EXISTS "products_access" ON public.products;

-- Super Admin full access
CREATE POLICY "super_admin_products"
ON public.products
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

-- Workspace members ka wè/kreye/modifye products nan workspace yo
CREATE POLICY "workspace_products_access"
ON public.products
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- CONTENT_LIBRARY TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "content_access" ON public.content_library;

CREATE POLICY "super_admin_content"
ON public.content_library
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_content_access"
ON public.content_library
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- POSTS_SCHEDULED TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "posts_access" ON public.posts_scheduled;

CREATE POLICY "super_admin_posts"
ON public.posts_scheduled
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_posts_access"
ON public.posts_scheduled
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- FUNNELS TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "funnels_access" ON public.funnels;

CREATE POLICY "super_admin_funnels"
ON public.funnels
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_funnels_access"
ON public.funnels
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- PAGES TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "pages_access" ON public.pages;

CREATE POLICY "super_admin_pages"
ON public.pages
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_pages_access"
ON public.pages
FOR ALL
TO authenticated
USING (
  funnel_id IN (
    SELECT id FROM public.funnels 
    WHERE workspace_id = public.get_user_workspace_id()
  )
)
WITH CHECK (
  funnel_id IN (
    SELECT id FROM public.funnels 
    WHERE workspace_id = public.get_user_workspace_id()
  )
);

-- ============================================================================
-- LEADS TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "leads_access" ON public.leads;

CREATE POLICY "super_admin_leads"
ON public.leads
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_leads_access"
ON public.leads
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- TRANSACTIONS TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "transactions_access" ON public.transactions;

CREATE POLICY "super_admin_transactions"
ON public.transactions
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_transactions_access"
ON public.transactions
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- PRODUCT_RESEARCH_REPORTS TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "reports_access" ON public.product_research_reports;

CREATE POLICY "super_admin_reports"
ON public.product_research_reports
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_reports_access"
ON public.product_research_reports
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- AGENT_MEMORY TABLE - FIX RLS
-- ============================================================================

DROP POLICY IF EXISTS "memory_access" ON public.agent_memory;

CREATE POLICY "super_admin_memory"
ON public.agent_memory
FOR ALL
TO authenticated
USING (public.is_user_super_admin() = true)
WITH CHECK (public.is_user_super_admin() = true);

CREATE POLICY "workspace_memory_access"
ON public.agent_memory
FOR ALL
TO authenticated
USING (workspace_id = public.get_user_workspace_id())
WITH CHECK (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Verifye ke policies yo aplike
DO $$
DECLARE
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies
  WHERE schemaname = 'public';
  
  RAISE NOTICE '✅ Total RLS policies active: %', policy_count;
  
  IF policy_count >= 20 THEN
    RAISE NOTICE '✅ RLS policies properly configured';
  ELSE
    RAISE WARNING '⚠️  Some RLS policies may be missing';
  END IF;
END $$;

