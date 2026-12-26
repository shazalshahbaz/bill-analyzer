import { Router } from "express";
import auth from "../middleware/auth.js";
import { uploadBillFile } from "../middleware/upload.js";
import { validateBody } from "../validators/authValidator.js";
import { parsedBillSchema } from "../validators/billValidator.js";
import {
  createBill,
  getBills,
  getBill,
  getBillFile,
  deleteBill,
  parseBillHandler,
  updateParsedBill,
} from "../controllers/billController.js";

const router = Router();

// All bill routes require authentication
router.use(auth);

router.post("/", uploadBillFile, createBill);
router.get("/", getBills);
router.get("/:id", getBill);
router.get("/:id/file", getBillFile);
router.delete("/:id", deleteBill);
router.post("/:id/parse", parseBillHandler);
router.patch("/:id/parsed", validateBody(parsedBillSchema), updateParsedBill);

export default router;