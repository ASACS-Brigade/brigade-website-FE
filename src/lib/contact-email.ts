const website = "https://allsaintssurulerebrigade.com";
const inbox = "bbgb.asacs@gmail.com";

type ContactEmailFields = {
  name: string;
  email: string;
  phone?: string;
  title: string;
  subject: string;
  inquiryType: string;
  preferredContactMethod: string;
  message: string;
};

function escapeEmailHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}

function shell(preview: string, eyebrow: string, heading: string, body: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${heading}</title>
  <style>
    @media only screen and (max-width:480px) {
      .email-frame { padding:12px 8px !important; }
      .email-padding { padding:24px 20px !important; }
      .brand-name { font-size:15px !important; }
      .email-heading { font-size:26px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#edf2f7;color:#173b61;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#edf2f7;">
    <tr><td class="email-frame" align="center" style="padding:28px 12px;">
      <!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;table-layout:fixed;border:1px solid #dce4ed;background-color:#ffffff;border-radius:8px;overflow:hidden;">
        <tr><td style="height:5px;background-color:#d4a72c;font-size:0;">&nbsp;</td></tr>
        <tr><td class="email-padding" style="padding:28px 32px;background-color:#173b61;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="38" valign="middle"><img src="${website}/images/bb-Logo.png" alt="BB" width="38" height="48" style="display:block;border:0;color:#ffffff;font-size:12px;"></td>
              <td valign="middle" style="padding:0 12px;color:#ffffff;">
                <p class="brand-name" style="margin:0;font-size:18px;line-height:25px;font-weight:bold;color:#ffffff;">All Saints Surulere Brigade</p>
                <p style="margin:5px 0 0;font-size:12px;line-height:18px;color:#dbe6f0;">5th &amp; 9th Surulere Companies</p>
              </td>
              <td width="31" align="right" valign="middle"><img src="${website}/images/gb-logo.png" alt="GB" width="31" height="48" style="display:block;border:0;color:#ffffff;font-size:12px;"></td>
            </tr>
          </table>
        </td></tr>
        <tr><td class="email-padding" style="padding:32px;">
          <p style="margin:0 0 12px;font-size:12px;line-height:18px;font-weight:bold;color:#886410;">${eyebrow}</p>
          <h1 class="email-heading" style="margin:0 0 20px;font-size:30px;line-height:1.25;font-weight:bold;color:#173b61;">${heading}</h1>
          ${body}
        </td></tr>
        <tr><td class="email-padding" style="padding:24px 32px;border-top:1px solid #dce4ed;background-color:#f7f9fc;">
          <p style="margin:0;font-size:13px;line-height:21px;color:#475569;"><strong style="color:#173b61;">Faith. Leadership. Service.</strong><br>All Saints Anglican Church, Surulere, Lagos, Nigeria.</p>
          <p style="margin:12px 0 0;font-size:12px;line-height:20px;color:#475569;"><a href="${website}" style="color:#173b61;text-decoration:underline;">Visit our website</a><br><a href="mailto:${inbox}" style="color:#173b61;text-decoration:underline;">${inbox}</a></p>
          <p style="margin:12px 0 0;font-size:11px;line-height:18px;color:#64748b;">&copy; ${new Date().getFullYear()} All Saints Surulere Brigade</p>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
}

function detail(label: string, value: string) {
  return `<tr>
    <th scope="row" width="34%" align="left" valign="top" style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:13px;line-height:20px;color:#475569;">${label}</th>
    <td valign="top" style="padding:10px 12px;border-bottom:1px solid #e2e8f0;font-size:14px;line-height:20px;color:#173b61;word-break:break-word;overflow-wrap:anywhere;">${escapeEmailHtml(value)}</td>
  </tr>`;
}

export function createContactEmails(fields: ContactEmailFields) {
  const notification = {
    subject: "[Brigade contact] " + fields.subject,
    text: [
      "New website enquiry", "Name: " + fields.name, "Email: " + fields.email,
      ...(fields.phone ? ["Phone: " + fields.phone] : []),
      "Title: " + fields.title,
      "Subject: " + fields.subject, "Enquiry: " + fields.inquiryType,
      "Preferred reply: " + fields.preferredContactMethod,
      "", fields.message, "", "Use Reply to respond directly to the visitor.",
    ].join("\n"),
    html: shell("A new enquiry has arrived through the Brigade website.", "CONTACT FORM", "New website enquiry",
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;background-color:#f7f9fc;">
        <tr><td style="border-left:3px solid #d4a72c;padding:18px 16px;word-break:break-word;overflow-wrap:anywhere;">
          <p style="margin:0 0 6px;font-size:12px;line-height:18px;font-weight:bold;color:#886410;">${escapeEmailHtml(fields.inquiryType)}</p>
          <h2 style="margin:0;font-size:20px;line-height:27px;color:#173b61;">${escapeEmailHtml(fields.subject)}</h2>
          ${fields.title === fields.subject ? "" : `<p style="margin:6px 0 0;font-size:14px;line-height:22px;color:#475569;">${escapeEmailHtml(fields.title)}</p>`}
          <p style="margin:14px 0 0;font-size:15px;line-height:25px;color:#334155;">${escapeEmailHtml(fields.message).replace(/\r\n|\r|\n/g, "<br>")}</p>
        </td></tr>
      </table>
      <h2 style="margin:24px 0 8px;font-size:17px;line-height:24px;color:#173b61;">Contact details</h2>
      <table width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-top:1px solid #e2e8f0;">
        ${detail("Name", fields.name)}
        ${detail("Email", fields.email)}
        ${fields.phone ? detail("Phone", fields.phone) : ""}
        ${detail("Preferred reply", fields.preferredContactMethod)}
      </table>
      <p style="margin:20px 0 0;font-size:14px;line-height:23px;color:#475569;">Select <strong>Reply</strong> in your email app to respond directly to the visitor.</p>`),
  };

  // Do not reflect visitor-controlled messages or links into an automatic response.
  const confirmation = {
    subject: "We've received your message | All Saints Surulere Brigade",
    text: [
      "Thank you for getting in touch.", "Your message has reached All Saints Surulere Brigade.",
      "Our team will review your enquiry and respond using the contact details you provided.",
      "There is no need to submit the form again. You can reply to this email if you need to follow up.",
      "", "If you did not contact us, you can safely ignore this confirmation.",
      "", "All Saints Surulere Brigade", website,
    ].join("\n"),
    html: shell("Your enquiry has reached the brigade team. Thank you for getting in touch.", "MESSAGE RECEIVED", "Thank you for reaching out.",
      `<p style="margin:0 0 20px;font-size:16px;line-height:27px;color:#475569;">Your message has reached <strong style="color:#173b61;">All Saints Surulere Brigade</strong>. We're glad you got in touch.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f7f9fc;border:1px solid #e2e8f0;border-radius:6px;">
        <tr><td style="padding:22px;">
          <h2 style="margin:0 0 10px;font-size:18px;line-height:26px;color:#173b61;">What happens next?</h2>
          <p style="margin:0;font-size:15px;line-height:25px;color:#475569;">Our team will review your enquiry and respond using the contact details you provided. There is no need to submit the form again.</p>
        </td></tr>
      </table>
      <p style="margin:24px 0;font-size:15px;line-height:25px;color:#475569;">Need to add something? Simply reply to this email to reach our team.</p>
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#173b61" style="border-radius:6px;mso-padding-alt:14px 24px;"><a href="${website}" style="display:inline-block;padding:14px 24px;color:#ffffff;text-decoration:none;font-size:14px;line-height:20px;font-weight:bold;">Explore the Brigade</a></td></tr></table>
      <p style="margin:28px 0 0;font-size:12px;line-height:20px;color:#64748b;">If you did not contact us, you can safely ignore this confirmation.</p>`),
  };
  return { notification, confirmation };
}
