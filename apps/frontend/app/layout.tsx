import type { Metadata, Viewport } from 'next';
import '../styles/globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3002'),
  title: {
    default: 'FANER AGENCY - AI Marketing Platform | Content Generation & Lead Management',
    template: '%s | FANER AGENCY',
  },
  description: 'AI-powered marketing automation platform. Generate viral content, research trending products, manage leads, and build conversion funnels. Available in Haitian Creole, English, and Spanish.',
  keywords: [
    'AI marketing',
    'content generation',
    'product research',
    'lead management',
    'TikTok marketing',
    'Instagram marketing',
    'marketing automation',
    'Haiti business',
    'Haitian Creole',
    'ecommerce tools',
  ],
  authors: [{ name: 'FANER AGENCY', url: 'https://faner.agency' }],
  creator: 'FANER AGENCY',
  publisher: 'FANER AGENCY',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'ht_HT',
    alternateLocale: ['en_US', 'es_ES'],
    url: '/',
    siteName: 'FANER AGENCY',
    title: 'FANER AGENCY - AI Marketing Platform',
    description: 'Generate viral content, research products, manage leads with AI',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FANER AGENCY - AI Marketing Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FANER AGENCY - AI Marketing Platform',
    description: 'Generate viral content, research products, manage leads with AI',
    images: ['/og-image.png'],
    creator: '@faneragency',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icons/icon-72x72.png', sizes: '72x72', type: 'image/png' },
      { url: '/icons/icon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icons/icon-128x128.png', sizes: '128x128', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/icons/icon-152x152.png', sizes: '152x152', type: 'image/png' },
      { url: '/icons/icon-180x180.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'FANER AGENCY',
  },
  applicationName: 'FANER AGENCY',
  category: 'business',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ht" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
