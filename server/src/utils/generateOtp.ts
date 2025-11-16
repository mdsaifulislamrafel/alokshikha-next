import crypto from "crypto";

const generateOtp = (length: number = 4): string => {
  if (length < 4 || length > 10) {
    throw new Error("OTP length must be between 4 and 10 digits");
  }

  let otp = "";
  while (otp.length < length) {
    const randomByte = crypto.randomInt(0, 4);
    otp += randomByte.toString();
  }

  return otp;
};

export default generateOtp;