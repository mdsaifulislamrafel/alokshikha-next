import express from "express";
import {
  getPayments,
  createPayment,
  updatePaymentStatus,
  getPaymentsByItemType,
  getPaymentsByStatus,
  getPaymentByUserId,
  getPdfPaymentsForInstructor,
  updatePaymentDetails,
  deletePayment,
} from "../controllers/paymentController";
import verifyToken from "../middleware/verifyToken";


const router = express.Router();

// User routes
router.post("/", verifyToken, createPayment);

// Admin routes
router.get("/", verifyToken,  getPayments);
router.get("/item-type", getPaymentsByItemType);
// router.get("/pending", authenticate, isAdmin, getPendingPayments)
router.get("/status", verifyToken, getPaymentsByStatus);
router.get("/instructor", verifyToken, getPdfPaymentsForInstructor)
router.get("/:id",verifyToken, getPaymentByUserId);
router.patch("/:id/details", updatePaymentDetails);
router.delete("/:id", deletePayment);

router
  .route("/:id/status")
  .patch(updatePaymentStatus)
  .put( updatePaymentStatus);

export default router;
