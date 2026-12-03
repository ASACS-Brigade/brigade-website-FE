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
