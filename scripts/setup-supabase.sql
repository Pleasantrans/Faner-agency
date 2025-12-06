-- ===================================================================
-- Script de Configuration Supabase pour FANER AGENCY
-- ===================================================================
-- 
-- INSTRUCTIONS:
-- 1. Copiez ce fichier dans Supabase Dashboard → SQL Editor
-- 2. Exécutez-le pour créer toutes les tables et politiques RLS
-- 3. Vérifiez que toutes les tables sont créées dans Table Editor
--
-- ===================================================================

-- Note: Ce fichier est une copie de supabase/migrations/001_initial_schema.sql
-- Il est fourni ici pour faciliter l'exécution manuelle dans le dashboard

-- IMPORTANT: Exécutez d'abord le fichier complet: supabase/migrations/001_initial_schema.sql
-- Ce script est juste une référence pour vérification

-- Après avoir exécuté les migrations, créez un super admin:
-- 
-- 1. Créez l'utilisateur dans Authentication → Users
-- 2. Exécutez cette requête pour définir le rôle:
--
-- UPDATE users 
-- SET role = 'super_admin' 
-- WHERE email = 'votre-email@exemple.com';

