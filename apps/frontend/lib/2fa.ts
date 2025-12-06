/**
 * Two-Factor Authentication (2FA)
 * TOTP-based 2FA using authenticator apps
 */

import * as crypto from 'crypto';

export interface TwoFactorSetup {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface TwoFactorVerification {
  success: boolean;
  error?: string;
}

/**
 * Generate 2FA secret for user
 */
export async function generate2FASecret(params: {
  userId: string;
  email: string;
}): Promise<TwoFactorSetup> {
  // Generate base32 secret (compatible with Google Authenticator)
  const secret = generateBase32Secret();

  // Generate QR code URL (otpauth:// format)
  const issuer = 'FANER AGENCY';
  const label = `${issuer}:${params.email}`;
  const qrCodeUrl = `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;

  // Generate backup codes
  const backupCodes = generateBackupCodes(10);

  // In production: Save to database
  // await db.users.update({
  //   where: { id: params.userId },
  //   data: {
  //     twoFactorSecret: await encrypt(secret),
  //     twoFactorBackupCodes: await encrypt(JSON.stringify(backupCodes)),
  //   },
  // });

  return {
    secret,
    qrCodeUrl,
    backupCodes,
  };
}

/**
 * Verify 2FA code
 */
export async function verify2FACode(params: {
  userId: string;
  code: string;
  useBackupCode?: boolean;
}): Promise<TwoFactorVerification> {
  // In production: Fetch user's 2FA secret from database
  // const user = await db.users.findUnique({ where: { id: params.userId } });
  // const secret = await decrypt(user.twoFactorSecret);

  if (params.useBackupCode) {
    // Verify backup code
    return verifyBackupCode(params.userId, params.code);
  }

  // Verify TOTP code
  const secret = 'TEMP_SECRET'; // Replace with actual secret from DB
  const isValid = verifyTOTP(secret, params.code);

  if (!isValid) {
    return {
      success: false,
      error: 'Invalid verification code',
    };
  }

  return {
    success: true,
  };
}

/**
 * Enable 2FA for user
 */
export async function enable2FA(params: {
  userId: string;
  code: string;
}): Promise<{ success: boolean; error?: string }> {
  // Verify the code first
  const verification = await verify2FACode({
    userId: params.userId,
    code: params.code,
  });

  if (!verification.success) {
    return verification;
  }

  // In production: Update database
  // await db.users.update({
  //   where: { id: params.userId },
  //   data: { twoFactorEnabled: true },
  // });

  return { success: true };
}

/**
 * Disable 2FA for user
 */
export async function disable2FA(params: {
  userId: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  // In production: Verify password first
  // const user = await db.users.findUnique({ where: { id: params.userId } });
  // const isValidPassword = await verifyPassword(params.password, user.passwordHash);
  
  // if (!isValidPassword) {
  //   return { success: false, error: 'Invalid password' };
  // }

  // Update database
  // await db.users.update({
  //   where: { id: params.userId },
  //   data: {
  //     twoFactorEnabled: false,
  //     twoFactorSecret: null,
  //     twoFactorBackupCodes: null,
  //   },
  // });

  return { success: true };
}

// Helper Functions

function generateBase32Secret(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let secret = '';
  
  for (let i = 0; i < length; i++) {
    secret += chars[Math.floor(Math.random() * chars.length)];
  }
  
  return secret;
}

function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  
  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    codes.push(code.match(/.{1,4}/g)!.join('-')); // Format: XXXX-XXXX
  }
  
  return codes;
}

function verifyTOTP(secret: string, token: string, window: number = 1): boolean {
  const time = Math.floor(Date.now() / 1000 / 30); // 30-second window

  // Check current time and nearby windows
  for (let i = -window; i <= window; i++) {
    const expectedToken = generateTOTP(secret, time + i);
    if (token === expectedToken) {
      return true;
    }
  }

  return false;
}

function generateTOTP(secret: string, time: number): string {
  // Simplified TOTP generation
  // In production: Use a proper TOTP library like @otplib/preset-default
  
  const buffer = Buffer.alloc(8);
  buffer.writeBigInt64BE(BigInt(time));

  const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'base32'));
  hmac.update(buffer);
  const hash = hmac.digest();

  const offset = hash[hash.length - 1] & 0xf;
  const binary =
    ((hash[offset] & 0x7f) << 24) |
    ((hash[offset + 1] & 0xff) << 16) |
    ((hash[offset + 2] & 0xff) << 8) |
    (hash[offset + 3] & 0xff);

  const otp = binary % 1000000;
  return otp.toString().padStart(6, '0');
}

async function verifyBackupCode(
  userId: string,
  code: string
): Promise<TwoFactorVerification> {
  // In production: Fetch and decrypt backup codes from database
  // const user = await db.users.findUnique({ where: { id: userId } });
  // const backupCodes = JSON.parse(await decrypt(user.twoFactorBackupCodes));

  const backupCodes: string[] = []; // Replace with actual codes

  const codeIndex = backupCodes.indexOf(code);
  if (codeIndex === -1) {
    return {
      success: false,
      error: 'Invalid backup code',
    };
  }

  // Remove used backup code
  backupCodes.splice(codeIndex, 1);

  // Update database
  // await db.users.update({
  //   where: { id: userId },
  //   data: {
  //     twoFactorBackupCodes: await encrypt(JSON.stringify(backupCodes)),
  //   },
  // });

  return {
    success: true,
  };
}

/**
 * Check if user has 2FA enabled
 */
export async function has2FAEnabled(userId: string): Promise<boolean> {
  // In production: Check database
  // const user = await db.users.findUnique({ where: { id: userId } });
  // return user?.twoFactorEnabled ?? false;

  return false;
}

/**
 * Get 2FA status for user
 */
export async function get2FAStatus(userId: string): Promise<{
  enabled: boolean;
  backupCodesRemaining: number;
}> {
  // In production: Fetch from database
  // const user = await db.users.findUnique({ where: { id: userId } });
  // const backupCodes = user.twoFactorBackupCodes
  //   ? JSON.parse(await decrypt(user.twoFactorBackupCodes))
  //   : [];

  return {
    enabled: false,
    backupCodesRemaining: 0,
  };
}

