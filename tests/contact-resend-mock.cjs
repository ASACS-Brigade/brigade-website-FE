const assert = require("node:assert/strict");

const fetchReal = globalThis.fetch;
globalThis.fetch = (input, init) => {
  if (String(input) !== "https://api.resend.com/emails") return fetchReal(input, init);
  const email = JSON.parse(init.body);
  assert.equal(init.headers.Authorization, "Bearer " + process.env.RESEND_API_KEY);
  assert.equal(email.from, "All Saints Surulere Brigade <contact@mail.allsaintssurulerebrigade.com>");
  assert.deepEqual(email.to, ["bbgb.asacs@gmail.com"]);
  assert.equal(email.reply_to, "visitor@example.com");
  assert.ok(email.text.includes("Synthetic contact test"));
  if (email.subject.endsWith("Provider rejected")) return Promise.resolve(new Response(null, { status: 403 }));
  return Promise.resolve(Response.json({ id: "synthetic-accepted" }));
};
