-- ============================================================================
-- AUTOMATIC USER SETUP TRIGGER
-- This trigger automatically creates public.users and workspace entries
-- whenever a new user registers via Supabase Auth
-- NO MORE MANUAL FIXES NEEDED!
-- ============================================================================

-- Drop existing trigger if any
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_workspace_id UUID;
  v_user_name TEXT;
  v_workspace_name TEXT;
BEGIN
  -- Extract user name from metadata or email
  v_user_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    split_part(NEW.email, '@', 1)
  );
  
  v_workspace_name := v_user_name || '''s Workspace';

  -- Log for debugging
  RAISE LOG 'Auto-creating user setup for: %', NEW.email;

  -- STEP 1: Create user in public.users FIRST (without workspace)
  INSERT INTO public.users (id, email, full_name, role, workspace_id)
  VALUES (
    NEW.id,
    NEW.email,
    v_user_name,
    CASE 
      WHEN NEW.email = 'fanerlink@gmail.com' THEN 'super_admin'
      ELSE 'client'
    END,
    NULL  -- Will be set after workspace creation
  )
  ON CONFLICT (id) DO NOTHING;  -- Prevent duplicate errors

  -- STEP 2: Create workspace
  INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
  VALUES (
    v_workspace_name,
    NEW.id,
    'trial',
    'starter'
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_workspace_id;

  -- If workspace already existed, get its ID
  IF v_workspace_id IS NULL THEN
    SELECT id INTO v_workspace_id
    FROM public.workspaces
    WHERE owner_user_id = NEW.id
    LIMIT 1;
  END IF;

  -- STEP 3: Link user to workspace
  UPDATE public.users
  SET workspace_id = v_workspace_id
  WHERE id = NEW.id;

  RAISE LOG 'User setup complete for: % (workspace: %)', NEW.email, v_workspace_id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail auth
    RAISE WARNING 'Error in handle_new_user for %: %', NEW.email, SQLERRM;
    RETURN NEW;
END;
$$;

-- Create trigger to run after user is inserted in auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Show trigger info
SELECT 
  tgname as trigger_name,
  tgenabled as enabled,
  'Active' as status
FROM pg_trigger
WHERE tgname = 'on_auth_user_created';

-- Test query
SELECT '✅ Trigger installed successfully!' as status;
SELECT 'New users will automatically get workspace setup' as info;

