// utils/emailTemplates.ts

export const otpEmailTemplate = (name: string, otp: string) => {
  return `
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; 
                font-family: Arial, sans-serif; background-color: #f9f9f9; 
                border: 1px solid #ddd;">
      <div style="text-align: center; padding-bottom: 20px;">
        <h2 style="color: #333;">Hello ${name},</h2>
      </div>
      <div style="background: #ffffff; padding: 20px; border-radius: 8px;">
        <p style="font-size: 16px; color: #555;">
          Thank you for registering. Use the following OTP to verify your account:
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <div style="display: inline-block; background: #4CAF50; color: #fff; 
                      padding: 15px 30px; font-size: 22px; font-weight: bold; 
                      border-radius: 8px; letter-spacing: 4px;">
            ${otp}
          </div>
        </div>
        <p style="font-size: 14px; color: #999; text-align: center;">
          This OTP is valid for the next 10 minutes.
        </p>
      </div>
      <div style="text-align: center; font-size: 12px; color: #bbb; margin-top: 20px;">
        &copy; ${new Date().getFullYear()} FastCart. All rights reserved.
      </div>
    </div>
  `;
};
