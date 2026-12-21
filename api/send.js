/* Vercel serverless function: receives the hire / feedback forms and emails them to you with Resend.
   Settings live in Vercel > Project > Settings > Environment Variables:
     RESEND_API_KEY   your Resend API key (required)
     MAIL_TO          the email that should receive the messages (optional, defaults below)
*/
const DEFAULT_TO = "vincent542006@gmail.com";
const FROM = "Portfolio <onboarding@resend.dev>";

const SPEC = {
  hire:     { title: "New hire request",  subject: n => `Hire request from ${n}`,        keys: ["Name", "Task", "Pay", "Work type", "Contact"], nameKey: "Name", max: { Name: 100, Task: 2000, Pay: 60, "Work type": 30, Contact: 200 } },
  feedback: { title: "New feedback",      subject: n => `Portfolio feedback from ${n}`, keys: ["From", "Feedback"],                           nameKey: "From", max: { From: 100, Feedback: 1000 } }
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const FONT = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

function buildHtml(spec, rows, name, replyTo, bannerUrl){
  const body = rows.map(([k, v]) => `
        <tr><td style="padding:16px 0;border-top:1px solid #16352a;">
          <div style="font:700 11px/1 ${FONT};letter-spacing:.14em;text-transform:uppercase;color:#4fbf86;margin:0 0 8px;">${esc(k)}</div>
          <div style="font:400 16px/1.6 ${FONT};color:#e8fbf0;">${esc(v).replace(/\n/g, "<br>")}</div>
        </td></tr>`).join("");
  const button = replyTo ? `
        <tr><td style="padding:22px 0 4px;border-top:1px solid #16352a;">
          <a href="mailto:${esc(replyTo)}" style="display:inline-block;background:#31ff8a;color:#02110a;font:700 14px/1 ${FONT};text-decoration:none;padding:13px 26px;border-radius:999px;">Reply to ${esc(name)}</a>
        </td></tr>` : "";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${esc(spec.title)}</title></head>
<body style="margin:0;padding:0;background:#030605;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(spec.title)} from ${esc(name)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#030605" style="background:#030605;">
    <tr><td align="center" style="padding:32px 14px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
        <tr><td style="padding:0 4px 18px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td width="40" height="40" align="center" bgcolor="#31ff8a" style="background:#31ff8a;border-radius:12px;font:800 15px/40px ${FONT};color:#02110a;">JV</td>
            <td style="padding-left:12px;font:600 14px/1.3 ${FONT};color:#9ec9b0;">John Vincent Casia<br><span style="font-weight:400;color:#6f9a84;">Portfolio</span></td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#09130e;border:1px solid #1b4a35;border-radius:18px;overflow:hidden;">
          <img src="${esc(bannerUrl)}" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:17px 17px 0 0;background:#04100a;">
          <div style="padding:28px 30px 26px;">
          <div style="font:700 12px/1 ${FONT};letter-spacing:.16em;text-transform:uppercase;color:#31ff8a;margin:0 0 10px;">Portfolio inbox</div>
          <div style="font:700 26px/1.2 ${FONT};color:#ffffff;margin:0 0 22px;">${esc(spec.title)}</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}${button}
          </table>
          </div>
        </td></tr>
        <tr><td style="padding:18px 6px 0;font:400 12px/1.6 ${FONT};color:#5f8571;text-align:center;">Sent from your portfolio website.</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false, error: "Method not allowed" }); }
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(500).json({ ok: false, error: "Email is not configured" });

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const spec = b && SPEC[b.type];
  if (!spec || !Array.isArray(b.fields)) return res.status(400).json({ ok: false, error: "Bad request" });

  const got = {};
  b.fields.forEach(f => { if (Array.isArray(f) && typeof f[0] === "string" && spec.keys.includes(f[0])) got[f[0]] = String(f[1] == null ? "" : f[1]).trim().slice(0, spec.max[f[0]]); });
  const name = got[spec.nameKey];
  const main = got[spec.keys[1]];
  if (!name || name.length < 2 || !main || main.length < 2) return res.status(400).json({ ok: false, error: "Missing fields" });

  const rows = spec.keys.filter(k => got[k]).map(k => [k, got[k]]);
  const replyTo = Object.values(got).find(isEmail);
  // The banner picture is served from your own website: images/email-banner.jpg
  const host = (req.headers && (req.headers["x-forwarded-host"] || req.headers.host)) || "localhost";
  const bannerUrl = `https://${host}/images/email-banner.jpg`;
  const payload = {
    from: FROM,
    to: [String(process.env.MAIL_TO || DEFAULT_TO).trim().toLowerCase()],
    subject: spec.subject(name.replace(/[\r\n]+/g, " ")),
    html: buildHtml(spec, rows, name, replyTo, bannerUrl),
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n")
  };
  if (replyTo) payload.reply_to = replyTo;

  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!r.ok) {
      const raw = await r.text(); console.error("Resend error", r.status, raw);
      let why = ""; try { why = JSON.parse(raw).message || ""; } catch (e) {}
      return res.status(502).json({ ok: false, error: ("Email service error " + r.status + (why ? ": " + why : "")).slice(0, 220) });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ ok: false, error: "Could not reach email service" });
  }
};
module.exports.buildHtml = buildHtml;
