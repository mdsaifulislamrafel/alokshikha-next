import nodemailer from "nodemailer"
import config from "../config"

interface EmailData {
  email: string
  subject: string
  html: string
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: config.SMTP_USERNAME,
    pass: config.SMTP_PASSWORD,
  },
})

export const sendEmailWithNodemailer = async (emailData: EmailData): Promise<void> => {
  const mailOptions = {
    from: `AlokShikha <${config.SMTP_USERNAME}>`,
    to: emailData.email,
    subject: emailData.subject,
    html: emailData.html,
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log("Message sent", info.response)
  } catch (error) {
    console.error("Message sending failed", (error as Error).message)
    throw error
  }
}
