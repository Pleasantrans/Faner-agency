/**
 * Next.js Middleware
 * Handles:
 * - Locale routing (HT/EN/ES)
 * - Auth protection
 * - Redirects based on user role
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, type Language } from './lib/i18n';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Extract language from path (ht, en, es)
  const pathSegments = pathname.split('/').filter(Boolean);
  const firstSegment = pathSegments[0]?.toLowerCase();
  
  let locale: Language = DEFAULT_LANGUAGE;
  let pathWithoutLocale = pathname;
  
  // Check if first segment is a language code
  const langMap: Record<string, Language> = {
    'ht': 'HT',
    'en': 'EN',
    'es': 'ES',
  };
  
  if (firstSegment && langMap[firstSegment]) {
    locale = langMap[firstSegment];
    pathWithoutLocale = '/' + pathSegments.slice(1).join('/');
  }
  
  // Public routes that don't require auth
  const publicRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password'];
  const isPublicRoute = publicRoutes.some(route => pathWithoutLocale.startsWith(route)) || pathWithoutLocale === '' || pathWithoutLocale === '/';
  
  // Create Supabase client for SSR
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({ name, value, ...options });
          supabaseResponse.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: any) {
          request.cookies.set({ name, value: '', ...options });
          supabaseResponse.cookies.set({ name, value: '', ...options });
        },
      },
    }
  );
  
  // Check auth for protected routes
  if (!isPublicRoute) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    
    if (!session) {
      // Redirect to login with locale
      const langPrefix = locale.toLowerCase();
      const loginUrl = new URL(`/${langPrefix}/auth/login`, request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
    
    // Get user data
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      const langPrefix = locale.toLowerCase();
      const loginUrl = new URL(`/${langPrefix}/auth/login`, request.url);
      return NextResponse.redirect(loginUrl);
    }
    
    // Get user role from database
    const { data: userData } = await supabase
      .from('users')
      .select('role, workspace_id')
      .eq('id', user.id)
      .single();
    
    if (userData) {
      // 3-tier redirect system
      const role = userData.role as 'super_admin' | 'admin' | 'client';
      const isClientRoute = pathWithoutLocale.startsWith('/client');
      const isAdminRoute = pathWithoutLocale.startsWith('/admin');
      const isSuperAdminRoute = pathWithoutLocale.startsWith('/super-admin');
      const langPrefix = locale.toLowerCase();
      
      // Redirect based on role
      if (role === 'super_admin') {
        if (!isSuperAdminRoute && !isPublicRoute) {
          return NextResponse.redirect(new URL(`/${langPrefix}/super-admin/dashboard`, request.url));
        }
      } else if (role === 'admin') {
        if (!isAdminRoute && !isPublicRoute) {
          return NextResponse.redirect(new URL(`/${langPrefix}/admin/dashboard`, request.url));
        }
      } else if (role === 'client') {
        if (!isClientRoute && !isPublicRoute) {
          return NextResponse.redirect(new URL(`/${langPrefix}/client/dashboard`, request.url));
        }
      }
      
      // Prevent access to unauthorized routes
      if (role === 'client' && (isSuperAdminRoute || isAdminRoute)) {
        return NextResponse.redirect(new URL(`/${langPrefix}/client/dashboard`, request.url));
      }
      if (role === 'admin' && isSuperAdminRoute) {
        return NextResponse.redirect(new URL(`/${langPrefix}/admin/dashboard`, request.url));
      }
    }
  }
  
  // Ensure locale is in URL for non-public routes
  if (!firstSegment || !langMap[firstSegment]) {
    const langPrefix = locale.toLowerCase();
    return NextResponse.redirect(new URL(`/${langPrefix}${pathname}`, request.url));
  }
  
  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

