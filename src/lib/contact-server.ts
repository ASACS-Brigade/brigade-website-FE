import { createHmac } from "node:crypto";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { contactSubmission } from "./contact-fields";
import { createContactEmails } from "./contact-email";

const site = "allsaintssurulerebrigade.com";
const recipient = "bbgb.asacs@gmail.com";
const defaultSender = "contact@mail." + site;
const maxBytes = 16 * 1024;
const windowMs = 15 * 60 * 1000;
const unavailable = "The form is temporarily unavailable. Please try again or email us directly.";

function reply(status: number, message: string, retryAfter?: number, confirmationSent?: boolean) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter) headers.set("Retry-After", String(retryAfter));
  return Response.json({ success: status < 300, message, confirmationSent }, { status, headers });
}

function allowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin === "https://" + site || origin === "https://www." + site) return true;
  return Boolean(origin && /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(origin) &&
    origin === "http://" + request.headers.get("host"));
}

async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        throw new RangeError();
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

async function claimSlot(dir: string, prefix: string, limit: number) {
  for (let slot = 0; slot < limit; slot++) {
    const path = join(dir, prefix + "-" + slot);
    try {
      await writeFile(path, "", { flag: "wx", mode: 0o600 });
      return path;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
  }
  return null;
}

let lastCleaned = -1;

async function reserve(request: Request, secret: string) {
  const hash = (value: string) => createHmac("sha256", secret).update(value).digest("hex");
  const root = join(tmpdir(), "asacs-contact-" + hash("rate-limit-v1").slice(0, 24));
  const now = Date.now();
  const window = Math.floor(now / windowMs);
  const dir = join(root, String(window));
  await mkdir(dir, { recursive: true, mode: 0o700 });
  if (lastCleaned !== window) {
    lastCleaned = window;
    const entries = await readdir(root, { withFileTypes: true });
    await Promise.all(entries.filter((entry) =>
      entry.isDirectory() && /^\d+$/.test(entry.name) && Number(entry.name) < window - 1
    ).map((entry) => rm(join(root, entry.name), { recursive: true, force: true })));
  }

  // Atomic slots share the cap across workers; the global cap also applies without a trusted IP.
  const global = await claimSlot(dir, "site", 20);
  const retryAfter = Math.ceil(((window + 1) * windowMs - now) / 1000);
  if (!global) return retryAfter;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "";
  const real = request.headers.get("x-real-ip")?.trim() ?? "";
  const ip = isIP(real) ? real : isIP(forwarded) ? forwarded : "unknown";
  if (await claimSlot(dir, hash(ip), 3)) return 0;
  await rm(global, { force: true });
  return retryAfter;
}

export async function handleContact(request: Request) {
  if (!allowedOrigin(request)) return reply(403, "Please submit the form from the brigade website.");
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply(415, "Please submit the contact form as JSON.");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) {
    return reply(413, "Your message is too large. Please shorten it.");
  }

  let data: unknown;
  try {
    data = await readBody(request);
  } catch (error) {
    if (error instanceof RangeError) return reply(413, "Your message is too large. Please shorten it.");
    return reply(400, "The message could not be read. Please check your details.");
  }
  const result = contactSubmission.safeParse(data);
  if (!result.success) return reply(400, "Please check your details and message length.");

  const key = process.env.RESEND_API_KEY?.trim();
  const sender = process.env.CONTACT_FROM_EMAIL?.trim() || defaultSender;
  const senderDomain = sender.split("@")[1]?.toLowerCase() ?? "";
  if (!key || !z.email().safeParse(sender).success ||
      !(senderDomain === site || senderDomain.endsWith("." + site))) {
    return reply(503, unavailable);
  }

  const fields = result.data;
  try {
    const retryAfter = await reserve(request, key);
    if (retryAfter) return reply(429, "Too many messages. Please try again later.", retryAfter);

    const { notification, confirmation } = createContactEmails(fields);
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "All Saints Surulere Brigade <" + sender + ">",
        to: [recipient],
        reply_to: fields.email,
        ...notification,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return reply(503, unavailable);
    const receipt = await response.json();
    if (typeof receipt?.id !== "string" || !receipt.id) return reply(503, unavailable);
    // The enquiry is already delivered to Resend. A receipt failure must not invite duplicate submissions.
    let confirmationSent = false;
    try {
      const acknowledgement = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "All Saints Surulere Brigade <" + sender + ">",
          to: [fields.email],
          reply_to: recipient,
          ...confirmation,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (acknowledgement.ok) {
        const receipt = await acknowledgement.json();
        confirmationSent = typeof receipt?.id === "string" && Boolean(receipt.id);
      }
    } catch {
      // Do not log the visitor's details or discard an accepted enquiry.
    }
    return reply(200, "Your message was accepted for delivery.", undefined, confirmationSent);
  } catch {
    return reply(503, unavailable);
  }
}
