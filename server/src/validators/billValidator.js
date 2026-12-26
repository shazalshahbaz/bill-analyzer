import { z } from "zod";

const lineItemSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
  amount: z.number({ invalid_type_error: "Amount must be a number" }).finite(),
});

export const parsedBillSchema = z.object({
  company: z.string().trim().min(1, "Company name is required"),
  customerName: z.string().trim().nullable(),
  accountNumber: z.string().trim().nullable(),
  billingMonth: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Billing month must be in YYYY-MM format")
    .nullable(),
  issueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Issue date must be in YYYY-MM-DD format")
    .nullable(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Due date must be in YYYY-MM-DD format")
    .nullable(),
  unitsConsumed: z.number().finite().nullable(),
  previousReading: z.number().finite().nullable(),
  currentReading: z.number().finite().nullable(),
  charges: z.array(lineItemSchema),
  taxes: z.array(lineItemSchema),
  totalAmount: z.number().finite().nullable(),
  amountAfterDueDate: z.number().finite().nullable(),
  confidence: z.enum(["high", "medium", "low"]),
  warnings: z.array(z.string()),
});