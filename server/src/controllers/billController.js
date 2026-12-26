import fs from "fs";
import {
  createBillRecord,
  listUserBills,
  getUserBillById,
  getBillFileInfo,
  deleteUserBillById,
  parseUserBill,
  updateUserBillParsedData,
} from "../services/billService.js";

export const createBill = async (req, res, next) => {
  try {
    const bill = await createBillRecord(req.user._id, req.file);
    res.status(201).json({ bill });
  } catch (error) {
    next(error);
  }
};

export const getBills = async (req, res, next) => {
  try {
    const result = await listUserBills(
      req.user._id,
      req.query.page,
      req.query.limit
    );
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getBill = async (req, res, next) => {
  try {
    const bill = await getUserBillById(req.user._id, req.params.id);
    res.status(200).json({ bill });
  } catch (error) {
    next(error);
  }
};

export const getBillFile = async (req, res, next) => {
  try {
    const { filePath, mimeType, originalFileName } = await getBillFileInfo(
      req.user._id,
      req.params.id
    );

    const safeFileName = originalFileName.replace(/["\r\n]/g, "_");
    res.setHeader("Content-Type", mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${safeFileName}"`
    );

    const stream = fs.createReadStream(filePath);
    stream.on("error", (streamErr) => next(streamErr));
    stream.pipe(res);
  } catch (error) {
    next(error);
  }
};

export const deleteBill = async (req, res, next) => {
  try {
    const result = await deleteUserBillById(req.user._id, req.params.id);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const parseBillHandler = async (req, res, next) => {
  try {
    const bill = await parseUserBill(req.user._id, req.params.id);
    res.status(200).json({ bill });
  } catch (error) {
    next(error);
  }
};

export const updateParsedBill = async (req, res, next) => {
  try {
    const bill = await updateUserBillParsedData(
      req.user._id,
      req.params.id,
      req.body
    );
    res.status(200).json({ bill });
  } catch (error) {
    next(error);
  }
};