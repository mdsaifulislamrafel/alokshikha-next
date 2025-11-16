import express from "express";
import { addShippingFee, deleteShippingFee, getShippingFee } from "../controllers/shippingFeeController";
import verifyToken from "../middleware/verifyToken";

const router = express.Router();

router.post("/", verifyToken, addShippingFee)

router.get("/", verifyToken, getShippingFee)

router.delete("/", verifyToken, deleteShippingFee);

export default router