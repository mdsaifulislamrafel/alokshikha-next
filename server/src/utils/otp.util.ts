import crypto from 'crypto';

export class OTPUtil {
  /**
   * Generate a 4-digit OTP
   */
  static generateOTP(): string {
    return crypto.randomInt(1000, 9999).toString(); // 4-digit range
  }

  /**
   * Generate OTP expiry time (10 minutes from now)
   */
  static generateOTPExpiry(): Date {
    return new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  }

  /**
   * Check if OTP is expired
   */
  static isOTPExpired(expiryTime: Date): boolean {
    return new Date() > expiryTime;
  }

  /**
   * Validate OTP format (4 digits)
   */
  static isValidOTPFormat(otp: string): boolean {
    return /^\d{4}$/.test(otp);
  }
}
