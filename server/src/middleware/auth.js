import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Verifies the Bearer JWT token and attaches the user (without passwordHash) to req.user.
 */
const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      const error = new Error("Token mojood nahi hai. Pehle login karein.");
      error.statusCode = 401;
      return next(error);
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      const error = new Error("Server configuration error: JWT_SECRET missing");
      error.statusCode = 500;
      return next(error);
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user) {
      const error = new Error("User nahi mila. Dobara login karein.");
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    next();
  } catch (err) {
    const error = new Error("Invalid ya expired token. Dobara login karein.");
    error.statusCode = 401;
    next(error);
  }
};

export default auth;