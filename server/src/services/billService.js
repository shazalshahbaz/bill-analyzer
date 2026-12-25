import fs from "fs/promises";
import mongoose from "mongoose";
import Bill from "../models/Bill.js";

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const formatBill = (bill) => ({
  id: bill._id,
  originalFileName: bill.originalFileName,
  mimeType: bill.mimeType,
  fileSize: bill.fileSize,
  status: bill.status,
  parsedData: bill.parsedData,
  calculation: bill.calculation,
  explanation: bill.explanation,
  errorMessage: bill.errorMessage,
  createdAt: bill.createdAt,
});

/**
 * Creates a new Bill record after multer saves the uploaded file.
 */
export const createBillRecord = async (userId, file) => {
  if (!file) {
    throw createHttpError("Please upload a bill file under field name 'bill'.", 400);
  }

  const bill = await Bill.create({
    user: userId,
    originalFileName: file.originalname,
    filePath: file.path,
    mimeType: file.mimetype,
    fileSize: file.size,
    status: "uploaded",
  });

  return formatBill(bill);
};

/**
 * Returns paginated bills belonging to the logged-in user (newest first).
 */
export const listUserBills = async (userId, page = 1, limit = 10) => {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 10));
  const skip = (safePage - 1) * safeLimit;

  const [bills, total] = await Promise.all([
    Bill.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit),
    Bill.countDocuments({ user: userId }),
  ]);

  return {
    bills: bills.map(formatBill),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

/**
 * Returns a single bill only if owned by the requesting user (404 otherwise).
 */
export const getUserBillById = async (userId, billId) => {
  if (!isValidObjectId(billId)) {
    throw createHttpError("Bill not found.", 404);
  }

  const bill = await Bill.findOne({ _id: billId, user: userId });
  if (!bill) {
    throw createHttpError("Bill not found.", 404);
  }

  return formatBill(bill);
};

/**
 * Returns file metadata for streaming after verifying ownership and disk existence.
 */
export const getBillFileInfo = async (userId, billId) => {
  if (!isValidObjectId(billId)) {
    throw createHttpError("Bill not found.", 404);
  }

  const bill = await Bill.findOne({ _id: billId, user: userId });
  if (!bill) {
    throw createHttpError("Bill not found.", 404);
  }

  try {
    await fs.access(bill.filePath);
  } catch {
    throw createHttpError("Bill file not found on server.", 404);
  }

  return {
    filePath: bill.filePath,
    mimeType: bill.mimeType,
    originalFileName: bill.originalFileName,
  };
};

/**
 * Deletes the Bill record and its file on disk (owner only).
 */
export const deleteUserBillById = async (userId, billId) => {
  if (!isValidObjectId(billId)) {
    throw createHttpError("Bill not found.", 404);
  }

  const bill = await Bill.findOneAndDelete({ _id: billId, user: userId });
  if (!bill) {
    throw createHttpError("Bill not found.", 404);
  }

  try {
    await fs.unlink(bill.filePath);
  } catch (err) {
    // Ignore if the file was already removed from disk
    if (err.code !== "ENOENT") {
      console.error(`Failed to delete file ${bill.filePath}:`, err.message);
    }
  }

  return { message: "Bill deleted successfully." };
};