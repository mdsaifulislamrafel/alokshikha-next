import axios from 'axios';
import { sendEmailWithNodemailer } from './sendOtpWithEmail';
import AppError from './AppError';
const API_KEY = process.env.BULKSMSBD_API_KEY;
const ID = process.env.SENDER_ID;


const sendOptWithPhone = async(phone: string, otp: string) => {
    if (!API_KEY || !ID) {
      throw new AppError(500, "SMS service credentials are missing");
    }

    const message = `Your otp is ${otp}. valid for 5 minutes. Don't share your otp with anyoune`;
    const encodedMessage = encodeURIComponent(message);

    try {
      const res = await axios.post(
        `http://bulksmsbd.net/api/smsapi?api_key=${API_KEY}&type=text&number=${phone}&senderid=${ID}&message=${encodedMessage}`
      );
    } catch (error) {
      throw new AppError(400, "Failed to send Otp");
    }
  }

  export default sendOptWithPhone;

