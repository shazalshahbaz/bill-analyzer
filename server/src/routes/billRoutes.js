import { Router } from "express";
import auth from "../middleware/auth.js";
import { uploadBillFile } from "../middleware/upload.js";
import {
  createBill,
  getBills,
  getBill,
  getBillFile,
  deleteBill,
} from "../controllers/billController.js";

const router = Router();

// All bill routes require authentication
router.use(auth);

router.post("/", uploadBillFile, createBill);
router.get("/", getBills);
router.get("/:id", getBill);
router.get("/:id/file", getBillFile);
router.delete("/:id", deleteBill);

export default router;