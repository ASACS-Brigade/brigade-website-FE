const assert = require("node:assert/strict");

const fetchReal = globalThis.fetch;
let rejectConfirmation = false;
globalThis.fetch = (input, init) => {
  if (String(input) !== "https://api.resend.com/emails") return fetchReal(input, init);
  const email = JSON.parse(init.body);
  assert.equal(init.headers.Authorization, "Bearer " + process.env.RESEND_API_KEY);
  assert.equal(email.from, "All Saints Surulere Brigade <contact@mail.allsaintssurulerebrigade.com>");
  assert.ok(email.html.includes('<table role="presentation"'));
  assert.ok(email.html.includes('All Saints Surulere Brigade'));
  assert.ok(email.html.includes('/images/bb-Logo.png'));
  assert.ok(email.html.includes('/images/gb-logo.png'));
  if (email.to[0] === "visitor@example.com") {
    assert.equal(email.reply_to, "bbgb.asacs@gmail.com");
    assert.ok(email.subject.startsWith("We've received your message"));
    assert.ok(email.html.includes("What happens next?"));
    assert.ok(email.text.includes("Thank you for getting in touch."));
    for (const body of [email.html, email.text]) {
      assert.ok(!body.includes("Synthetic contact test"));
      assert.ok(!body.includes("visitor@example.com"));
    }
    if (rejectConfirmation) return Promise.resolve(new Response(null, { status: 503 }));
    return Promise.resolve(Response.json({ id: "synthetic-confirmation" }));
  }
  assert.deepEqual(email.to, ["bbgb.asacs@gmail.com"]);
  assert.equal(email.reply_to, "visitor@example.com");
  assert.ok(email.text.includes("Synthetic contact test"));
  assert.ok(email.html.includes("Contact details"));
  assert.ok(email.html.includes("Synthetic contact test<br>&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(!email.html.includes("<img src=x"));
  rejectConfirmation = email.subject.endsWith("Confirmation failure");
  if (email.subject.endsWith("Provider rejected")) return Promise.resolve(new Response(null, { status: 403 }));
  return Promise.resolve(Response.json({ id: "synthetic-accepted" }));
};
