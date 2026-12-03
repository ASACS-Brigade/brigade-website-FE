import { z } from "zod";

export const contactLimits = {
  name: 100,
  email: 254,
  phone: 40,
  title: 120,
  subject: 140,
  message: 3000,
};

export const enquiryTypes = [
  "General enquiry",
  "Membership and registration",
  "Events and parade",
  "Partnership or sponsorship",
  "Pastoral or prayer request",
] as const;

export const replyMethods = ["Email", "Phone call", "WhatsApp"] as const;

const singleLine = (label: string, max: number) => z.string().trim()
  .max(max, `${label} must be ${max} characters or fewer.`)
  .regex(/^[^\p{Cc}\u2028\u2029]*$/u, `${label} must be on one line.`);
const requiredLine = (label: string, max: number) => singleLine(label, max)
  .min(1, `${label} is required.`);

export const contactSubmission = z.strictObject({
  name: requiredLine("Full name", contactLimits.name),
  email: requiredLine("Email address", contactLimits.email)
    .pipe(z.email({ error: "Enter a valid email address." })),
  phone: singleLine("Phone number", contactLimits.phone).optional(),
  title: requiredLine("Message title", contactLimits.title),
  inquiryType: z.enum(enquiryTypes, { error: "Choose an enquiry type." }),
  preferredContactMethod: z.enum(replyMethods, { error: "Choose a preferred reply method." }),
  subject: requiredLine("Subject", contactLimits.subject),
  message: z.string().trim().min(1, "Message is required.")
    .max(contactLimits.message, `Message must be ${contactLimits.message} characters or fewer.`),
  website: z.literal("").optional(),
});
