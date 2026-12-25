import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string({ required_error: "Naam likhna zaroori hai" })
    .trim()
    .min(2, "Naam kam az kam 2 haroof ka hona chahiye")
    .max(100, "Naam 100 haroof se kam hona chahiye"),
  email: z
    .string({ required_error: "Email likhna zaroori hai" })
    .trim()
    .toLowerCase()
    .email("Sahi email address likhein"),
  password: z
    .string({ required_error: "Password likhna zaroori hai" })
    .min(8, "Password kam az kam 8 haroof ka hona chahiye"),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email likhna zaroori hai" })
    .trim()
    .toLowerCase()
    .email("Sahi email address likhein"),
  password: z
    .string({ required_error: "Password likhna zaroori hai" })
    .min(8, "Password kam az kam 8 haroof ka hona chahiye"),
});

/**
 * Express middleware factory to validate req.body against a Zod schema.
 */
export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const error = new Error(firstIssue?.message || "Invalid input");
    error.statusCode = 400;
    return next(error);
  }

  req.body = result.data;
  next();
};