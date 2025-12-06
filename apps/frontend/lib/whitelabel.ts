/**
 * White-label Configuration
 * Allow organizations to customize branding
 */

export interface WhiteLabelConfig {
  organizationId: string;
  enabled: boolean;
  
  // Branding
  brandName: string;
  logo: {
    primary: string; // URL to logo
    secondary?: string; // URL to alt logo
    favicon?: string;
  };
  
  // Colors
  colors: {
    primary: string; // hex color
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  
  // Domain
  customDomain?: string;
  subdomain?: string; // e.g., "acme" -> acme.faner.agency
  
  // Email
  emailFrom?: {
    name: string;
    email: string;
  };
  
  // Features
  features: {
    showPoweredBy: boolean; // "Powered by Faner Agency"
    customFooter?: string;
    customTermsUrl?: string;
    customPrivacyUrl?: string;
  };
  
  // Theme
  theme: {
    fontFamily?: string;
    borderRadius?: 'none' | 'small' | 'medium' | 'large';
    mode?: 'light' | 'dark' | 'auto';
  };
}

// Default white-label config
export const DEFAULT_WHITELABEL: WhiteLabelConfig = {
  organizationId: 'default',
  enabled: false,
  brandName: 'FANER AGENCY',
  logo: {
    primary: '/logo.svg',
    favicon: '/favicon.ico',
  },
  colors: {
    primary: '#10b981', // emerald-500
    secondary: '#06b6d4', // cyan-500
    accent: '#8b5cf6', // purple-500
    background: '#0f172a', // slate-950
    text: '#f1f5f9', // slate-100
  },
  features: {
    showPoweredBy: true,
  },
  theme: {
    fontFamily: 'Inter',
    borderRadius: 'medium',
    mode: 'dark',
  },
};

/**
 * Get white-label config for organization
 */
export async function getWhiteLabelConfig(
  organizationId: string
): Promise<WhiteLabelConfig> {
  // In production: Fetch from database
  // const config = await db.whitelabel.findUnique({ where: { organizationId } });
  
  // For now, return default
  return DEFAULT_WHITELABEL;
}

/**
 * Apply white-label config to page
 */
export function applyWhiteLabel(config: WhiteLabelConfig) {
  if (!config.enabled) return;

  // Update document title
  if (typeof document !== 'undefined') {
    document.title = config.brandName;
  }

  // Update favicon
  if (config.logo.favicon && typeof document !== 'undefined') {
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (favicon) {
      favicon.href = config.logo.favicon;
    }
  }

  // Update CSS variables
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', config.colors.primary);
    root.style.setProperty('--color-secondary', config.colors.secondary);
    root.style.setProperty('--color-accent', config.colors.accent);
    root.style.setProperty('--color-background', config.colors.background);
    root.style.setProperty('--color-text', config.colors.text);

    if (config.theme.fontFamily) {
      root.style.setProperty('--font-family', config.theme.fontFamily);
    }

    if (config.theme.borderRadius) {
      const radiusMap = {
        none: '0px',
        small: '4px',
        medium: '8px',
        large: '16px',
      };
      root.style.setProperty('--border-radius', radiusMap[config.theme.borderRadius]);
    }
  }
}

/**
 * Get custom email sender config
 */
export function getEmailSender(config: WhiteLabelConfig) {
  if (config.emailFrom) {
    return {
      name: config.emailFrom.name,
      email: config.emailFrom.email,
    };
  }

  return {
    name: 'FANER AGENCY',
    email: 'noreply@faner.agency',
  };
}

/**
 * Generate white-label CSS
 */
export function generateWhiteLabelCSS(config: WhiteLabelConfig): string {
  if (!config.enabled) return '';

  return `
    :root {
      --color-primary: ${config.colors.primary};
      --color-secondary: ${config.colors.secondary};
      --color-accent: ${config.colors.accent};
      --color-background: ${config.colors.background};
      --color-text: ${config.colors.text};
      ${config.theme.fontFamily ? `--font-family: ${config.theme.fontFamily};` : ''}
      ${
        config.theme.borderRadius
          ? `--border-radius: ${
              {
                none: '0px',
                small: '4px',
                medium: '8px',
                large: '16px',
              }[config.theme.borderRadius]
            };`
          : ''
      }
    }

    body {
      background-color: var(--color-background);
      color: var(--color-text);
      font-family: var(--font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
    }

    .btn-primary {
      background-color: var(--color-primary);
    }

    .btn-primary:hover {
      opacity: 0.9;
    }

    .text-primary {
      color: var(--color-primary);
    }

    .border-primary {
      border-color: var(--color-primary);
    }

    .rounded {
      border-radius: var(--border-radius, 8px);
    }
  `;
}

/**
 * Save white-label config (admin only)
 */
export async function saveWhiteLabelConfig(
  organizationId: string,
  config: Partial<WhiteLabelConfig>
): Promise<WhiteLabelConfig> {
  // In production: Save to database
  // const updated = await db.whitelabel.upsert({ ... });
  
  // For now, return merged config
  const current = await getWhiteLabelConfig(organizationId);
  return {
    ...current,
    ...config,
  };
}

