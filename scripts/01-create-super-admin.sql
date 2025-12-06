-- ===================================================================
-- Créer un Super Admin
-- ===================================================================
-- 
-- INSTRUCTIONS:
-- 1. Créez d'abord l'utilisateur dans Authentication → Users
-- 2. Remplacez l'email ci-dessous par votre vrai email
-- 3. Exécutez ce script dans SQL Editor
-- ===================================================================

-- Mettre à jour le rôle en super_admin
UPDATE users 
SET role = 'super_admin',
    full_name = 'Super Admin'
WHERE email = 'admin@fanerlink.com';  -- ⚠️ REMPLACEZ PAR VOTRE EMAIL

-- Vérifier que ça a fonctionné
SELECT 
    id, 
    email, 
    full_name, 
    role, 
    workspace_id,
    is_active,
    created_at 
FROM users 
WHERE email = 'admin@fanerlink.com';  -- ⚠️ REMPLACEZ PAR VOTRE EMAIL

-- Si vous voulez voir tous les utilisateurs
-- SELECT * FROM users;

