/**
 * Email Templates for FANER AGENCY
 * Using Resend (resend.com) or SendGrid
 */

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export const EmailTemplates = {
  /**
   * Welcome Email (sent after registration)
   */
  welcome: (userName: string, language: 'HT' | 'EN' | 'ES'): EmailTemplate => {
    const content = {
      HT: {
        subject: `Byenveni nan FANER AGENCY, ${userName}! 🎉`,
        greeting: `Bonjou ${userName},`,
        intro: `Mèsi pou w enskri! Ou fèk pran yon gran desizyon pou biznis ou.`,
        steps: [
          `Jenere 30 jou kontni (5 min)`,
          `Scan platfòm yo pou trending products (2 min)`,
          `Gade tutorial nou yo (10 min)`
        ],
        cta: `Kòmanse Kounye a`,
        footer: `Bezwen èd? Reponn email sa a dirèkteman.`
      },
      EN: {
        subject: `Welcome to FANER AGENCY, ${userName}! 🎉`,
        greeting: `Hello ${userName},`,
        intro: `Thanks for signing up! You've just made a great decision for your business.`,
        steps: [
          `Generate 30 days of content (5 min)`,
          `Scan platforms for trending products (2 min)`,
          `Watch our tutorials (10 min)`
        ],
        cta: `Get Started Now`,
        footer: `Need help? Reply to this email directly.`
      },
      ES: {
        subject: `¡Bienvenido a FANER AGENCY, ${userName}! 🎉`,
        greeting: `Hola ${userName},`,
        intro: `¡Gracias por registrarte! Acabas de tomar una gran decisión para tu negocio.`,
        steps: [
          `Genera 30 días de contenido (5 min)`,
          `Escanea plataformas para productos tendencia (2 min)`,
          `Mira nuestros tutoriales (10 min)`
        ],
        cta: `Comenzar Ahora`,
        footer: `¿Necesitas ayuda? Responde directamente a este correo.`
      }
    };

    const t = content[language];
    
    return {
      subject: t.subject,
      html: `
<!DOCTYPE html>
<html lang="${language.toLowerCase()}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background-color: #f8fafc;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8fafc; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 15px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%); padding: 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">FANER AGENCY</h1>
              <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">AI Marketing Platform</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 16px 0; color: #0f172a; font-size: 20px;">${t.greeting}</h2>
              <p style="margin: 0 0 24px 0; color: #475569; font-size: 16px; line-height: 1.5;">${t.intro}</p>
              
              <p style="margin: 0 0 16px 0; color: #0f172a; font-size: 16px; font-weight: 600;">Vwala sa w ka fè KOUNYE A:</p>
              
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                ${t.steps.map((step, i) => `
                  <tr>
                    <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                      <span style="display: inline-block; width: 24px; height: 24px; background: #10b981; color: #ffffff; text-align: center; border-radius: 50%; font-weight: bold; margin-right: 12px;">${i + 1}</span>
                      <span style="color: #475569; font-size: 14px;">${step}</span>
                    </td>
                  </tr>
                `).join('')}
              </table>
              
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${process.env.NEXT_PUBLIC_SITE_URL}/ht/client/dashboard" 
                       style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                      ${t.cta} →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 32px 0 0 0; color: #64748b; font-size: 14px; line-height: 1.5;">${t.footer}</p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 24px; text-align: center;">
              <p style="margin: 0 0 8px 0; color: #64748b; font-size: 12px;">
                Avèk lanmou, Ekip FANER AGENCY 🇭🇹
              </p>
              <p style="margin: 0; color: #94a3b8; font-size: 12px;">
                © 2024 FANER AGENCY. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
      text: `${t.greeting}\n\n${t.intro}\n\n${t.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n${t.cta}: ${process.env.NEXT_PUBLIC_SITE_URL}/ht/client/dashboard\n\n${t.footer}\n\nAvèk lanmou,\nEkip FANER AGENCY`
    };
  },

  /**
   * Content Generated Notification
   */
  contentGenerated: (userName: string, contentCount: number, language: 'HT' | 'EN' | 'ES'): EmailTemplate => {
    const content = {
      HT: {
        subject: `✨ ${contentCount} kontni jenere pou ou!`,
        message: `Bonjou ${userName},\n\nAI nou an fèk jenere ${contentCount} moso kontni pou ou! Ou ka konsillte yo kounye a nan dashboard ou.`,
      },
      EN: {
        subject: `✨ ${contentCount} pieces of content generated for you!`,
        message: `Hello ${userName},\n\nOur AI just generated ${contentCount} pieces of content for you! You can review them now in your dashboard.`,
      },
      ES: {
        subject: `✨ ¡${contentCount} contenidos generados para ti!`,
        message: `Hola ${userName},\n\nNuestra IA acaba de generar ${contentCount} contenidos para ti! Puedes revisarlos ahora en tu panel.`,
      }
    };

    const t = content[language];
    return {
      subject: t.subject,
      html: `<p>${t.message}</p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/${language.toLowerCase()}/client/content">View Content</a>`,
      text: t.message
    };
  },

  /**
   * New Lead Captured
   */
  leadCaptured: (userName: string, leadName: string, leadEmail: string, language: 'HT' | 'EN' | 'ES'): EmailTemplate => {
    const content = {
      HT: {
        subject: `🎯 Nouvo Lead: ${leadName}`,
        message: `Bonjou ${userName},\n\nOu gen yon nouvo lead!\n\nNon: ${leadName}\nEmail: ${leadEmail}\n\nKòmanse diskisyon an kounye a pou w konvèti l.`,
      },
      EN: {
        subject: `🎯 New Lead: ${leadName}`,
        message: `Hello ${userName},\n\nYou have a new lead!\n\nName: ${leadName}\nEmail: ${leadEmail}\n\nStart the conversation now to convert them.`,
      },
      ES: {
        subject: `🎯 Nuevo Lead: ${leadName}`,
        message: `Hola ${userName},\n\n¡Tienes un nuevo lead!\n\nNombre: ${leadName}\nEmail: ${leadEmail}\n\nInicia la conversación ahora para convertirlo.`,
      }
    };

    const t = content[language];
    return {
      subject: t.subject,
      html: `<p>${t.message}</p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/${language.toLowerCase()}/client/leads">View Leads</a>`,
      text: t.message
    };
  },

  /**
   * Trending Product Alert
   */
  trendingProduct: (userName: string, productName: string, score: number, language: 'HT' | 'EN' | 'ES'): EmailTemplate => {
    const content = {
      HT: {
        subject: `🔥 Pwodwi Trending: ${productName} (${score}/100)`,
        message: `Bonjou ${userName},\n\nNou dekouvri yon pwodwi trending pou ou:\n\n${productName}\nTrend Score: ${score}/100\n\nCheck li kounye a anvan konpetisyon an!`,
      },
      EN: {
        subject: `🔥 Trending Product: ${productName} (${score}/100)`,
        message: `Hello ${userName},\n\nWe discovered a trending product for you:\n\n${productName}\nTrend Score: ${score}/100\n\nCheck it now before your competition!`,
      },
      ES: {
        subject: `🔥 Producto Tendencia: ${productName} (${score}/100)`,
        message: `Hola ${userName},\n\nDescubrimos un producto tendencia para ti:\n\n${productName}\nPuntuación: ${score}/100\n\n¡Revísalo ahora antes que tu competencia!`,
      }
    };

    const t = content[language];
    return {
      subject: t.subject,
      html: `<p>${t.message}</p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/${language.toLowerCase()}/client/products">View Products</a>`,
      text: t.message
    };
  },
};

/**
 * Send email using Resend or SendGrid
 */
export async function sendEmail(params: {
  to: string;
  template: EmailTemplate;
}): Promise<boolean> {
  try {
    // Using Resend (preferred)
    if (process.env.RESEND_API_KEY) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'FANER AGENCY <hello@faner.agency>',
          to: params.to,
          subject: params.template.subject,
          html: params.template.html,
          text: params.template.text,
        }),
      });

      return response.ok;
    }

    // Fallback: Log to console (dev mode)
    console.log('[Email] Would send:', {
      to: params.to,
      subject: params.template.subject,
    });
    return true;
  } catch (error) {
    console.error('[Email] Error:', error);
    return false;
  }
}

