-- ===================================================================
-- Vérifier que tout est bien configuré
-- ===================================================================

-- 1. Vérifier les extensions
SELECT extname, extversion 
FROM pg_extension 
WHERE extname IN ('uuid-ossp', 'pgcrypto', 'vector');

-- 2. Vérifier les tables créées
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 3. Vérifier les types ENUM
SELECT typname 
FROM pg_type 
WHERE typtype = 'e' 
  AND typnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
ORDER BY typname;

-- 4. Vérifier les politiques RLS
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 5. Vérifier les fonctions helper
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname IN ('get_user_workspace_id', 'is_user_super_admin');

-- 6. Vérifier le super admin
SELECT email, full_name, role, is_active 
FROM users 
WHERE role = 'super_admin';

