# 🔧 Solution pour l'erreur pgvector

## Problème

L'erreur `type "vector" does not exist` apparaît parce que l'extension **pgvector** n'est pas activée dans votre base de données Supabase.

```
ERROR: 42704: type "vector" does not exist 
LINE 254: embedding VECTOR(1536)
```

## ✅ Solutions

### Option 1: Activer pgvector (Recommandé)

#### Dans Supabase Dashboard:

1. Allez dans **Database** → **Extensions**
2. Recherchez **vector**
3. Cliquez sur **Enable** à côté de "vector"

Ou dans **SQL Editor**, exécutez:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Ensuite, ré-exécutez le script `003_clean_and_recreate.sql`.

### Option 2: Script mis à jour

J'ai mis à jour le script `003_clean_and_recreate.sql` pour inclure automatiquement l'activation de pgvector.

Le script contient maintenant:

```sql
-- Enable pgvector for vector embeddings (for RAG)
CREATE EXTENSION IF NOT EXISTS "vector";
```

**Ré-exécutez simplement le script** et cela devrait fonctionner!

### Option 3: Désactiver temporairement les embeddings

Si pgvector n'est pas disponible sur votre instance Supabase (rare), vous pouvez modifier temporairement la table `agent_memory`:

Dans le script, remplacez:

```sql
embedding VECTOR(1536),
```

Par:

```sql
embedding TEXT,  -- Temporaire jusqu'à activation de pgvector
```

## 🔍 Vérification

Pour vérifier si pgvector est activé:

```sql
SELECT * FROM pg_extension WHERE extname = 'vector';
```

Si la requête retourne une ligne, pgvector est activé. ✅

## 📋 Note

L'extension **pgvector** est nécessaire pour:
- Stocker les embeddings OpenAI (vecteurs de dimension 1536)
- Effectuer des recherches de similarité vectorielle
- Implémenter le système RAG (Retrieval Augmented Generation)

Elle devrait être disponible sur toutes les instances Supabase récentes.

