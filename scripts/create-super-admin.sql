-- ===================================================================
-- Script pour Créer un Super Admin
-- ===================================================================
-- 
-- INSTRUCTIONS:
-- 1. Créez d'abord l'utilisateur dans Supabase Dashboard → Authentication → Users
-- 2. Remplacez 'admin@faner.agency' par votre email
-- 3. Exécutez ce script dans SQL Editor
--
-- ===================================================================

-- Mettre à jour le rôle de l'utilisateur en super_admin
UPDATE users 
SET role = 'super_admin' 
WHERE email = 'admin@faner.agency';

-- Vérifier que la mise à jour a fonctionné
SELECT id, email, full_name, role, workspace_id 
FROM users 
WHERE email = 'admin@faner.agency';

-- Si vous voulez créer un workspace pour le super admin (optionnel)
-- INSERT INTO workspaces (name, default_language, plan_type, owner_user_id, status)
-- VALUES (
--   'Admin Workspace',
--   'HT',
--   'enterprise',
--   (SELECT id FROM users WHERE email = 'admin@faner.agency'),
--   'active'
-- );

