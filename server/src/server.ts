import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose"; // ✅ only here
import cookieParser from "cookie-parser";

// Routes
import categoryRoutes from "./routes/categoryRoutes";
import subcategoryRoutes from "./routes/subcategoryRoutes";
import bookRoutes from "./routes/bookRoutes";
import videoRoutes from "./routes/videoRoutes";
import pdfRoutes from "./routes/pdfRoutes";
import userRoutes from "./routes/userRoutes";
import teacherRouter from "./routes/teacherRoutes";
import authRoutes from "./routes/authRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import supportRouters from "./routes/supportRoutes";
import quizRouter from "./routes/quizRoutes";
import bannerRouter from "./routes/banner.route";
import filterRouter from "./routes/filterRoutes";
import contactRouter from "./routes/contactRoutes";
import noticeRouter from "./routes/noticeRoutes";
import shippingFeeRouter from "./routes/shippingFeeRoutes";
import globalErrorHandler from "./middleware/globalErrorHandler";

// Load env
dotenv.config({ path: path.resolve(__dirname, "../.env") }); 

// Express setup
const app = express();
app.use(cookieParser());
const PORT = process.env.PORT || 5006;
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      'https://education-client-beryl.vercel.app',
      'https://admin-swart-sigma-18.vercel.app',
      'https://alokshikha.com',
      'https://admin.alokshikha.com'
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  })
);

// Static files
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Routes
app.use("/api/categories", categoryRoutes); 
app.use("/api/books", bookRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/pdfs", pdfRoutes);
app.use("/api/user", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/support", supportRouters);
app.use("/api/quiz", quizRouter);
app.use("/api/banner", bannerRouter);
app.use("/api/teacher", teacherRouter);
app.use("/api/filter", filterRouter);
app.use("/api/message", contactRouter);
app.use("/api/notice", noticeRouter);
app.use("/api/shipping-fee", shippingFeeRouter);


// Health check
app.get("/", (_req, res) => {
  res.status(200).json({ status: "Alok shikha server is raining" });
});

app.use(globalErrorHandler)

// Connect DB & start server
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
