import dotenv from "dotenv";

dotenv.config();

export default {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || "5009",
  MONGODB_URI: process.env.MONGODB_URI || "",
  ACCESS_TOKEN_SECRET_KEY: process.env.ACCESS_TOKEN_SECRET_KEY || "",
  EXPIRE_ACCESS_TOKEN:
    (process.env.EXPIRE_ACCESS_TOKEN as
      | `${number}s`
      | `${number}m`
      | `${number}h`
      | `${number}d`
      | `${number}w`
      | `${number}y`) || "15m",
  REFRESH_TOKEN_SECRET_KEY: process.env.REFRESH_TOKEN_SECRET_KEY || "",
  EXPIRE_REFRESH_TOKEN:
    (process.env.EXPIRE_REFRESH_TOKEN as
      | `${number}s`
      | `${number}m`
      | `${number}h`
      | `${number}d`
      | `${number}w`
      | `${number}y`) || "7d",

  CLIENT_URL: process.env.CLIENT_URL,
  SMTP_USERNAME: process.env.SMTP_USERNAME || "",
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || "",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  STORE_ID: process.env.STORE_ID || "",
  STORE_PASSWORD: process.env.STORE_PASSWORD || "",
  SUCCESS_URL: process.env.SUCCESS_URL || "http://localhost:5009",
  FAILED_URL: process.env.FAILED_URL || "http://localhost:5009",
};
