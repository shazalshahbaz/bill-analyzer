import mongoose from "mongoose";

const billSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  originalFileName: {
    type: String,
    required: true,
    trim: true,
  },
  filePath: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["uploaded", "processing", "parsed", "failed"],
    default: "uploaded",
  },
  parsedData: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  calculation: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  explanation: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  errorMessage: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Bill = mongoose.model("Bill", billSchema);

export default Bill;