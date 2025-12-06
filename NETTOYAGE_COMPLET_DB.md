# 🧹 Nettoyage Complet de la Base de Données

## ⚠️ ATTENTION - IMPORTANT

Ce script va **SUPPRIMER TOUTES LES DONNÉES** de votre base de données Supabase et recréer le schéma proprement.

### Ce qui sera supprimé:
- ❌ Toutes les tables et leurs données
- ❌ Tous les types ENUM
- ❌ Toutes les politiques RLS
- ❌ Toutes les fonctions
- ❌ Tous les triggers
- ❌ Tous les utilisateurs (sauf ceux de Supabase Auth)

### Ce qui sera conservé:
- ✅ Les utilisateurs dans Supabase Authentication
- ✅ Les extensions (uuid-ossp, pgcrypto)
- ✅ La configuration Supabase

## 📋 Instructions

### Étape 1: Sauvegarder (si nécessaire)

Si vous avez des données importantes:
1. Allez dans **Table Editor** 
2. Exportez chaque table (bouton "..." → Export as CSV)

### Étape 2: Exécuter le Script

1. Ouvrez **Supabase Dashboard** → **SQL Editor**
2. Ouvrez le fichier `supabase/migrations/003_clean_and_recreate.sql`
3. Copiez **TOUT** le contenu
4. Collez dans l'éditeur SQL
5. Cliquez sur **Run** (ou Ctrl+Enter)

Le script va:
1. 🧹 Nettoyer toutes les tables, types, politiques, etc.
2. 🔨 Recréer le schéma complet
3. ✅ Configurer RLS
4. ✅ Créer les triggers

### Étape 3: Vérifier

Après l'exécution, vérifiez dans **Table Editor**:
- ✅ Toutes les tables sont vides
- ✅ Les tables existent (workspaces, users, products, etc.)

### Étape 4: Créer le Super Admin

1. **Authentication** → **Users** → **Add User**
2. Créez un utilisateur avec votre email
3. Cochez **Auto Confirm User**
4. Dans **SQL Editor**, exécutez:

```sql
UPDATE users 
SET role = 'super_admin' 
WHERE email = 'votre-email@exemple.com';
```

### Étape 5: Redémarrer le Serveur

```bash
# Arrêtez le serveur (Ctrl+C)
npm run dev
```

### Étape 6: Tester

1. Ouvrez http://localhost:3000/ht/auth/login
2. Connectez-vous avec votre super admin
3. Vous devriez être redirigé vers le dashboard

## 🔍 Vérification Finale

Dans Supabase Dashboard, vérifiez:

✅ **Table Editor**: 11 tables créées
- workspaces
- users
- products
- product_research_reports
- content_library
- posts_scheduled
- funnels
- pages
- leads
- transactions
- agent_memory

✅ **Authentication → Policies**: Chaque table a des politiques RLS

✅ **Authentication → Users**: Votre super admin est créé

## 🚨 Problèmes Courants

**Erreur: "permission denied"**
- Assurez-vous d'utiliser le service_role ou être super admin

**Erreur: "relation already exists"**
- Ré-exécutez le script, il nettoie automatiquement

**Tables vides après migration**
- C'est normal! Les données ont été supprimées
- Créez votre super admin et commencez à utiliser l'app

## ✅ C'est Fait!

Votre base de données est maintenant propre et prête à l'emploi! 🎉

Prochaine étape: Créez du contenu via l'interface de l'application.

