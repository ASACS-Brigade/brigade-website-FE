"use client";
import { useState, type ReactNode } from "react";
import { Send, CheckCircle } from "lucide-react";
import FadeIn from "../../layout/fade-in";
import { ApiError, submitContactMessage } from "../../../lib/api";
import { contactLimits, contactSubmission, enquiryTypes, replyMethods } from "../../../lib/contact-fields";

type FormState = {
  name: string;
  email: string;
  phone: string;
  title: string;
  inquiryType: string;
  preferredContactMethod: string;
  subject: string;
  message: string;
};

type FieldName = keyof FormState;
type Errors = Partial<FormState>;

const emptyForm: FormState = {
  name: "",
  email: "",
  phone: "",
  title: "",
  inquiryType: "",
  preferredContactMethod: "",
  subject: "",
  message: "",
};

function Field({ name, label, error, children }: {
  name: FieldName;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="mb-1.5 block text-xs font-medium text-muted">
        {label}{name !== "phone" && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && <p id={`contact-${name}-error`} className="mt-1 text-xs text-red-700 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default function ContactForm() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(err => ({ ...err, [e.target.name]: undefined }));
    setSubmitError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    const formElement = e.currentTarget;
    const website = String(new FormData(formElement).get("website") ?? "");
    setSubmitError("");
    const result = contactSubmission.safeParse(form);
    if (!result.success) {
      const nextErrors: Errors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as FieldName;
        nextErrors[field] ??= issue.message;
      }
      setErrors(nextErrors);
      requestAnimationFrame(() => formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      const receipt = await submitContactMessage({
        ...result.data,
        phone: result.data.phone || undefined,
        website,
      });
      setConfirmationSent(receipt.confirmationSent);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(error instanceof ApiError
        ? error.message
        : "We couldn't reach the website. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <FadeIn>
        <div role="status" className="flex flex-col items-center justify-center gap-4 py-16 text-center">
          <CheckCircle size={48} style={{ color: "#D4A017" }} />
          <h3 className="text-lg font-bold text-foreground">Message Sent!</h3>
          <p className="text-sm text-muted max-w-xs">
            Thank you for reaching out. We'll get back to you as soon as possible.
            {confirmationSent
              ? " A confirmation email is on its way to your inbox."
              : " Your enquiry was received, but we couldn't send your confirmation email. No need to submit again."}
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setForm(emptyForm);
            }}
            className="mt-2 text-sm font-medium underline"
            style={{ color: "#D4A017" }}
          >
            Send another message
          </button>
        </div>
      </FadeIn>
    );
  }

  function inputProps(name: FieldName) {
    return {
      id: `contact-${name}`,
      name,
      value: form[name],
      onChange: handleChange,
      required: name !== "phone",
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
      className: "w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/60 outline-none transition focus:border-[#D4A017] focus:ring-1 focus:ring-[#D4A017] aria-invalid:border-red-600" +
        (name === "message" ? " resize-none" : ""),
    };
  }

  return (
    <FadeIn>
      <div className="rounded-xl border border-border bg-background p-6 sm:p-8 shadow-sm">
        <h2 className="text-lg font-bold text-heading mb-6">Get In Touch</h2>

        <form onSubmit={handleSubmit} noValidate aria-busy={loading} className="flex flex-col gap-4">
          <div hidden>
            <label htmlFor="contact-website">Leave this field empty</label>
            <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <Field name="name" label="Full Name" error={errors.name}>
            <input
              {...inputProps("name")}
              type="text"
              autoComplete="name"
              maxLength={contactLimits.name}
              placeholder="Enter your name"
            />
          </Field>

          <Field name="email" label="Email Address" error={errors.email}>
            <input
              {...inputProps("email")}
              type="email"
              autoComplete="email"
              maxLength={contactLimits.email}
              placeholder="Enter your email address"
            />
          </Field>

          <Field name="phone" label="Phone Number (optional)" error={errors.phone}>
            <input
              {...inputProps("phone")}
              type="tel"
              autoComplete="tel"
              maxLength={contactLimits.phone}
              placeholder="Enter your phone number"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="title" label="Message Title" error={errors.title}>
              <input
                {...inputProps("title")}
                type="text"
                maxLength={contactLimits.title}
                placeholder="Short title for your message"
              />
            </Field>

            <Field name="preferredContactMethod" label="Preferred Reply" error={errors.preferredContactMethod}>
              <select {...inputProps("preferredContactMethod")}>
                <option value="" disabled>Select a reply method</option>
                {replyMethods.map((method) => <option key={method}>{method}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="inquiryType" label="Enquiry Type" error={errors.inquiryType}>
              <select {...inputProps("inquiryType")}>
                <option value="" disabled>Select an enquiry type</option>
                {enquiryTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </Field>

            <Field name="subject" label="Subject" error={errors.subject}>
              <input
                {...inputProps("subject")}
                type="text"
                maxLength={contactLimits.subject}
                placeholder="What should we help with?"
              />
            </Field>
          </div>

          <Field name="message" label="Message" error={errors.message}>
            <textarea
              {...inputProps("message")}
              maxLength={contactLimits.message}
              rows={5}
              placeholder="Type your message here..."
            />
          </Field>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            style={{ background: "#173B61" }}
          >
            {loading ? (
              <>
                <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                Sending…
              </>
            ) : (
              <>
                <Send size={15} />
                Send Message
              </>
            )}
          </button>

          {submitError && (
            <p role="alert" className="text-sm font-medium text-red-500">{submitError}</p>
          )}
        </form>
      </div>
    </FadeIn>
  );
}
