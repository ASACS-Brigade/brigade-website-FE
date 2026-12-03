import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("contact route in the production build", { timeout: 60000 }, async () => {
  const mockPath = fileURLToPath(new URL("./contact-resend-mock.cjs", import.meta.url));
  const key = "synthetic-" + randomUUID();
  const servers = [];
  const start = async () => {
    const child = spawn(process.execPath, [
      "--require", mockPath, "node_modules/next/dist/bin/next", "start",
      "-H", "127.0.0.1", "-p", "0",
    ], {
      env: { ...process.env, RESEND_API_KEY: key, CONTACT_FROM_EMAIL: "" },
      stdio: ["ignore", "pipe", "inherit"],
    });
    servers.push(child);
    return new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("exit", (code) => reject(new Error("Next exited: " + code)));
      let output = "";
      child.stdout.on("data", (chunk) => {
        output += chunk;
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
        if (url && output.includes("Ready")) resolve(url);
      });
    });
  };
  const data = {
    name: "Synthetic Visitor",
    email: "visitor@example.com",
    inquiryType: "General enquiry",
    preferredContactMethod: "Email",
    message: "Synthetic contact test",
  };
  try {
    const first = await start();
    const second = await start();
    const post = (base, body, headers = {}) => fetch(base + "/api/contact", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { Origin: base, "Content-Type": "application/json", ...headers },
    });
    assert.equal((await post(first, data, { Origin: "https://other.example" })).status, 403);
    assert.equal((await post(first, data, { "Content-Type": "text/plain" })).status, 415);
    assert.equal((await post(first, { ...data, message: "a".repeat(17000) })).status, 413);
    assert.equal((await post(first, { ...data, message: "a".repeat(3001) })).status, 400);
    assert.equal((await post(first, { ...data, email: "not-an-email" })).status, 400);
    assert.equal((await post(first, { ...data, subject: "Header\r\ninjection" })).status, 400);
    assert.equal((await post(first, { ...data, to: "other@example.com" })).status, 400);
    assert.equal((await post(first, { ...data, website: "https://spam.example" })).status, 400);
    assert.equal((await post(first, { ...data, subject: "Provider rejected" })).status, 503);
    const accepted = await post(first, data);
    assert.equal(accepted.status, 200);
    assert.equal((await accepted.json()).success, true);
    assert.equal((await post(second, data)).status, 200);
    const limited = await post(second, data);
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);

    for (let i = 1; i <= 17; i++) {
      assert.equal((await post(first, data, { "X-Forwarded-For": "192.0.2." + i })).status, 200);
    }
    assert.equal((await post(second, data, { "X-Forwarded-For": "192.0.2.100" })).status, 429);
  } finally {
    await Promise.all(servers.filter((child) => child.exitCode === null).map(async (child) => {
      const exited = once(child, "exit");
      child.kill();
      await exited;
    }));
  }
});
