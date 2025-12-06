-- ============================================================================
-- FINAL WORKING FIX - NO SYNTAX ERRORS
-- Copy from DO $$ to END $$ (lines 7-159)
-- ============================================================================

DO $$
DECLARE
  v_user RECORD;
  v_workspace_id UUID;
  v_fixed INTEGER := 0;
  v_user_name TEXT;
BEGIN
  -- ========================================================================
  -- PART 1: Install Trigger Function
  -- ========================================================================
  
  RAISE NOTICE '======================================';
  RAISE NOTICE 'PART 1: Installing trigger...';
  RAISE NOTICE '======================================';

  -- Drop if exists
  EXECUTE 'DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users';
  EXECUTE 'DROP FUNCTION IF EXISTS public.handle_new_user()';

  -- Create trigger function
  EXECUTE '
    CREATE OR REPLACE FUNCTION public.handle_new_user()
    RETURNS TRIGGER 
    SECURITY DEFINER
    SET search_path = public
    LANGUAGE plpgsql
    AS $func$
    DECLARE
      v_workspace_id UUID;
      v_user_name TEXT;
    BEGIN
      v_user_name := COALESCE(
        NEW.raw_user_meta_data->>''full_name'',
        split_part(NEW.email, ''@'', 1)
      );

      INSERT INTO public.users (id, email, full_name, role, workspace_id)
      VALUES (
        NEW.id,
        NEW.email,
        v_user_name,
        CASE WHEN NEW.email = ''fanerlink@gmail.com'' THEN ''super_admin'' ELSE ''client'' END,
        NULL
      )
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
      VALUES (
        v_user_name || ''''s Workspace'',
        NEW.id,
        ''trial'',
        ''starter''
      )
      ON CONFLICT DO NOTHING
      RETURNING id INTO v_workspace_id;

      IF v_workspace_id IS NULL THEN
        SELECT id INTO v_workspace_id FROM public.workspaces WHERE owner_user_id = NEW.id;
      END IF;

      UPDATE public.users SET workspace_id = v_workspace_id WHERE id = NEW.id;

      RETURN NEW;
    EXCEPTION
      WHEN OTHERS THEN
        RETURN NEW;
    END;
    $func$;
  ';

  -- Create trigger
  EXECUTE '
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_new_user();
  ';

  RAISE NOTICE '✅ Trigger installed successfully';

  -- ========================================================================
  -- PART 2: Fix Existing Users
  -- ========================================================================

  RAISE NOTICE '';
  RAISE NOTICE '======================================';
  RAISE NOTICE 'PART 2: Fixing existing users...';
  RAISE NOTICE '======================================';

  FOR v_user IN 
    SELECT au.id, au.email, au.raw_user_meta_data->>'full_name' as full_name
    FROM auth.users au
    LEFT JOIN public.users pu ON au.id = pu.id
    WHERE au.email NOT LIKE '%@supabase%'
    AND (pu.id IS NULL OR pu.workspace_id IS NULL)
  LOOP
    RAISE NOTICE 'Fixing: %', v_user.email;
    
    v_user_name := COALESCE(v_user.full_name, split_part(v_user.email, '@', 1));
    
    -- Create user if missing
    INSERT INTO public.users (id, email, full_name, role, workspace_id)
    VALUES (
      v_user.id,
      v_user.email,
      v_user_name,
      CASE WHEN v_user.email = 'fanerlink@gmail.com' THEN 'super_admin' ELSE 'client' END,
      NULL
    )
    ON CONFLICT (id) DO UPDATE
    SET full_name = COALESCE(EXCLUDED.full_name, public.users.full_name);

    -- Get or create workspace
    SELECT id INTO v_workspace_id
    FROM public.workspaces
    WHERE owner_user_id = v_user.id;

    IF v_workspace_id IS NULL THEN
      INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
      VALUES (v_user_name || '''s Workspace', v_user.id, 'trial', 'starter')
      RETURNING id INTO v_workspace_id;
    END IF;

    -- Link
    UPDATE public.users SET workspace_id = v_workspace_id WHERE id = v_user.id;
    
    v_fixed := v_fixed + 1;
    RAISE NOTICE '  ✅ Fixed %', v_user.email;
  END LOOP;

  RAISE NOTICE '';
  RAISE NOTICE '======================================';
  RAISE NOTICE '🎉 COMPLETE!';
  RAISE NOTICE '======================================';
  RAISE NOTICE '✅ Trigger installed';
  RAISE NOTICE '✅ Fixed % existing user(s)', v_fixed;
  RAISE NOTICE '';
  RAISE NOTICE 'All users can now login!';
  RAISE NOTICE '======================================';

END $$;

-- Final verification
SELECT 
  au.email,
  pu.role,
  w.name as workspace,
  CASE 
    WHEN pu.workspace_id IS NOT NULL THEN '✅ OK'
    ELSE '❌ Problem'
  END as status
FROM auth.users au
LEFT JOIN public.users pu ON au.id = pu.id
LEFT JOIN public.workspaces w ON pu.workspace_id = w.id
WHERE au.email NOT LIKE '%@supabase%'
ORDER BY au.created_at DESC;

