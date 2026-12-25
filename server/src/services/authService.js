import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = "7d";
const INVALID_CREDENTIALS_MESSAGE = "Email ya password galat hai";

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw createHttpError("Server configuration error: JWT_SECRET missing", 500);
  }
  return jwt.sign({ userId }, secret, { expiresIn: TOKEN_EXPIRY });
};

/**
 * Registers a new user, hashes password, and returns JWT + safe user object.
 */
export const signupUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createHttpError("Yeh email pehle se register hai", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });
  const token = signToken(user._id);

  return { token, user: formatUser(user) };
};

/**
 * Authenticates a user with generic error message to avoid email enumeration.
 */
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw createHttpError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const isPasswordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordMatch) {
    throw createHttpError(INVALID_CREDENTIALS_MESSAGE, 401);
  }

  const token = signToken(user._id);
  return { token, user: formatUser(user) };
};