-- ============================================================================
-- CREATE SAMPLE DATA FOR TESTING DASHBOARDS
-- Purpose: Generate realistic test data for client dashboards
-- ============================================================================

-- Variables (change client email to test with different accounts)
DO $$
DECLARE
  v_client_email TEXT := 'jean@test.com';  -- Change this to your test client email
  v_workspace_id UUID;
  v_user_id UUID;
BEGIN
  -- Get workspace_id for the client
  SELECT workspace_id, id INTO v_workspace_id, v_user_id
  FROM public.users
  WHERE email = v_client_email;

  IF v_workspace_id IS NULL THEN
    RAISE EXCEPTION 'Client % not found. Create account first via /ht/auth/register', v_client_email;
  END IF;

  RAISE NOTICE '✅ Found client: % (Workspace ID: %)', v_client_email, v_workspace_id;

  -- ========================================================================
  -- 1. CREATE SAMPLE PRODUCTS
  -- ========================================================================
  RAISE NOTICE '📦 Creating sample products...';
  
  INSERT INTO public.products (workspace_id, name, description, price, currency, category, is_active, language)
  VALUES
    (v_workspace_id, 'Kafe Kreyòl Premium', 'Kafe 100% Ayisyen, gou ekselans', 25.00, 'HTG', 'Food & Beverage', true, 'HT'),
    (v_workspace_id, 'T-Shirt Ayiti Cheri', 'T-shirt quality, design Ayisyen', 15.00, 'USD', 'Clothing', true, 'HT'),
    (v_workspace_id, 'Sèvis Konsiltasyon Biznis', 'Konsèy pou devlope biznis ou', 100.00, 'USD', 'Services', true, 'HT'),
    (v_workspace_id, 'Liv Digital Marketing', 'Aprann marketing dijital an Kreyòl', 9.99, 'USD', 'Education', true, 'HT'),
    (v_workspace_id, 'Masaj Tradisyonèl', 'Sèvis masaj Ayisyen', 50.00, 'HTG', 'Health & Wellness', true, 'HT')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Products created';

  -- ========================================================================
  -- 2. CREATE SAMPLE CONTENT
  -- ========================================================================
  RAISE NOTICE '📝 Creating sample content...';
  
  INSERT INTO public.content_library (workspace_id, title, content, content_type, platform, language, ai_generated, hashtags)
  VALUES
    (v_workspace_id, 'Dekouvri Kafe Kreyòl Premium', 'Bonjou zanmi! Jodi a m ap prezante nou kafe ki pi bon an Ayiti...', 'text', 'tiktok', 'HT', true, ARRAY['#KafeAyisyen', '#Premium', '#Haiti']),
    (v_workspace_id, 'T-Shirt Collection Nouvo', 'Check out our latest Ayiti Cheri collection! 🇭🇹', 'image', 'instagram', 'HT', true, ARRAY['#AyitiCheri', '#Fashion', '#Haiti']),
    (v_workspace_id, 'Tips Biznis: Kijan pou w vann plis', 'Vwala 5 strategies pou ogmante vant ou...', 'text', 'youtube', 'HT', true, ARRAY['#BiznisTips', '#Marketing', '#Haiti']),
    (v_workspace_id, 'Digital Marketing Course Preview', 'Free chapter from our course...', 'video', 'youtube', 'HT', true, ARRAY['#DigitalMarketing', '#Education']),
    (v_workspace_id, 'Benefits Masaj Ayisyen', 'Konesans tradisyonèl pou sante...', 'text', 'facebook', 'HT', false, ARRAY['#Wellness', '#Haiti', '#Health'])
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Content created';

  -- ========================================================================
  -- 3. CREATE SCHEDULED POSTS
  -- ========================================================================
  RAISE NOTICE '📅 Creating scheduled posts...';
  
  INSERT INTO public.posts_scheduled (workspace_id, content_id, platform, scheduled_at, status)
  SELECT 
    v_workspace_id,
    id,
    platform,
    NOW() + (interval '1 day' * (ROW_NUMBER() OVER())),
    CASE 
      WHEN ROW_NUMBER() OVER() <= 2 THEN 'scheduled'
      ELSE 'published'
    END
  FROM public.content_library
  WHERE workspace_id = v_workspace_id
  LIMIT 5
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Posts scheduled';

  -- ========================================================================
  -- 4. CREATE SAMPLE LEADS
  -- ========================================================================
  RAISE NOTICE '👥 Creating sample leads...';
  
  INSERT INTO public.leads (workspace_id, email, full_name, phone, status, source, language)
  VALUES
    (v_workspace_id, 'marie@example.com', 'Marie Dupont', '+509 1234-5678', 'new', 'tiktok', 'HT'),
    (v_workspace_id, 'jean@example.com', 'Jean Pierre', '+509 2345-6789', 'contacted', 'instagram', 'HT'),
    (v_workspace_id, 'rose@example.com', 'Rose Michel', '+509 3456-7890', 'qualified', 'youtube', 'HT'),
    (v_workspace_id, 'paul@example.com', 'Paul Joseph', '+509 4567-8901', 'converted', 'facebook', 'HT'),
    (v_workspace_id, 'anne@example.com', 'Anne Louis', '+509 5678-9012', 'new', 'whatsapp', 'HT'),
    (v_workspace_id, 'marc@example.com', 'Marc Charles', '+509 6789-0123', 'contacted', 'tiktok', 'HT'),
    (v_workspace_id, 'sophie@example.com', 'Sophie Bernard', '+509 7890-1234', 'new', 'instagram', 'HT')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Leads created';

  -- ========================================================================
  -- 5. CREATE SAMPLE FUNNELS
  -- ========================================================================
  RAISE NOTICE '🎯 Creating sample funnels...';
  
  INSERT INTO public.funnels (workspace_id, name, description, status, language)
  VALUES
    (v_workspace_id, 'Funnel Kafe Premium', 'Landing page pou vann kafe', 'active', 'HT'),
    (v_workspace_id, 'Funnel T-Shirt Collection', 'E-commerce funnel pou vêtements', 'active', 'HT'),
    (v_workspace_id, 'Funnel Lead Magnet', 'Free ebook pou capture leads', 'paused', 'HT')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Funnels created';

  -- ========================================================================
  -- 6. CREATE SAMPLE TRANSACTIONS
  -- ========================================================================
  RAISE NOTICE '💰 Creating sample transactions...';
  
  INSERT INTO public.transactions (workspace_id, type, amount, currency, status, payment_method)
  VALUES
    (v_workspace_id, 'affiliate', 45.50, 'USD', 'completed', 'paypal'),
    (v_workspace_id, 'affiliate', 30.00, 'USD', 'completed', 'stripe'),
    (v_workspace_id, 'affiliate', 25.75, 'USD', 'completed', 'paypal'),
    (v_workspace_id, 'affiliate', 15.00, 'USD', 'pending', 'stripe'),
    (v_workspace_id, 'subscription', 99.00, 'USD', 'completed', 'stripe')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE '✅ Transactions created';

  -- ========================================================================
  -- SUMMARY
  -- ========================================================================
  RAISE NOTICE '========================================';
  RAISE NOTICE '🎉 SAMPLE DATA CREATED SUCCESSFULLY!';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Client: %', v_client_email;
  RAISE NOTICE 'Workspace ID: %', v_workspace_id;
  RAISE NOTICE '';
  RAISE NOTICE 'Created:';
  RAISE NOTICE '  - 5 Products';
  RAISE NOTICE '  - 5 Content items';
  RAISE NOTICE '  - 5 Scheduled posts';
  RAISE NOTICE '  - 7 Leads';
  RAISE NOTICE '  - 3 Funnels';
  RAISE NOTICE '  - 5 Transactions ($116.25 revenue)';
  RAISE NOTICE '';
  RAISE NOTICE '✅ Ready to test dashboard!';
  RAISE NOTICE '========================================';

END $$;

-- Verify the data
SELECT '📊 VERIFICATION:' as status;

SELECT 'Products:' as type, COUNT(*) as count
FROM public.products
WHERE workspace_id = (SELECT workspace_id FROM public.users WHERE email = 'jean@test.com')
UNION ALL
SELECT 'Content:', COUNT(*)
FROM public.content_library
WHERE workspace_id = (SELECT workspace_id FROM public.users WHERE email = 'jean@test.com')
UNION ALL
SELECT 'Posts:', COUNT(*)
FROM public.posts_scheduled
WHERE workspace_id = (SELECT workspace_id FROM public.users WHERE email = 'jean@test.com')
UNION ALL
SELECT 'Leads:', COUNT(*)
FROM public.leads
WHERE workspace_id = (SELECT workspace_id FROM public.users WHERE email = 'jean@test.com')
UNION ALL
SELECT 'Funnels:', COUNT(*)
FROM public.funnels
WHERE workspace_id = (SELECT workspace_id FROM public.users WHERE email = 'jean@test.com')
UNION ALL
SELECT 'Transactions:', COUNT(*)
FROM public.transactions
WHERE workspace_id = (SELECT workspace_id FROM public.users WHERE email = 'jean@test.com');

