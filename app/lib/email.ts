/**
 * AhaSend API v2 client + email template builder.
 *
 * Handles authentication, sending, and the HTML/text confirmation templates
 * in a single module. All secrets are read from environment variables.
 *
 * @see https://ahasend.com/docs/api/v2/create-message
 */

const API_KEY = process.env.AHASEND_API_KEY;
const ACCOUNT_ID = process.env.AHASEND_ACCOUNT_ID;
const BASE_URL = "https://api.ahasend.com/v2/accounts";

// ─── Types ───────────────────────────────────────────────────────────

/** Payload accepted by the create-message endpoint. */
interface CreateMessagePayload {
    from: { email: string; name?: string };
    recipients: { email: string; name?: string }[];
    subject: string;
    html_content?: string;
    text_content?: string;
}

/** Shape of a single message in the API response. */
interface MessageResult {
    id: string;
    status: "queued" | "scheduled" | "failed";
    error: string | null;
}

// ─── Client ──────────────────────────────────────────────────────────

/**
 * Sends an email through the AhaSend API v2 create-message endpoint.
 *
 * @param payload - The message payload (from, recipients, subject, content).
 * @returns The first message result from the API response.
 * @throws {Error} When env vars are missing or the API returns an error.
 */
export async function sendEmail(
    payload: CreateMessagePayload
): Promise<MessageResult> {
    if (!API_KEY || !ACCOUNT_ID) {
        throw new Error(
            "Missing AHASEND_API_KEY or AHASEND_ACCOUNT_ID in environment variables."
        );
    }

    const res = await fetch(`${BASE_URL}/${ACCOUNT_ID}/messages`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg =
            (body as { error?: { message?: string } }).error?.message ??
            `AhaSend API error: ${res.status}`;
        throw new Error(msg);
    }

    const json = (await res.json()) as { data: MessageResult[] };
    return json.data[0];
}

// ─── Email Templates ─────────────────────────────────────────────────

/** Escapes HTML entities to prevent XSS in email content. */
function esc(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/**
 * Builds the dark-themed HTML confirmation email.
 *
 * @param name    - The user's name from the form.
 * @param message - The original message they submitted.
 */
export function buildHtmlEmail(name: string, message: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 16px;"><tr><td align="center">
    <table width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;">
      <tr><td style="padding-bottom:32px;">
        <p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#22d3ee;font-family:monospace;">AhaSend</p>
      </td></tr>
      <tr><td style="background:#18181b;border:1px solid #27272a;border-radius:12px;padding:32px;">
        <h1 style="margin:0 0 16px;font-size:20px;color:#fff;">Hi ${esc(name)},</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#a1a1aa;">
          We&rsquo;ve received your message and will get back to you as soon as possible. Below is a copy of what you sent us:
        </p>
        <table width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="background:#0a0a0a;border:1px solid #3f3f46;border-radius:8px;padding:20px;font-size:14px;line-height:1.7;color:#d4d4d8;font-family:monospace;white-space:pre-wrap;">${esc(message)}</td>
        </tr></table>
      </td></tr>
      <tr><td style="padding-top:28px;text-align:center;">
        <p style="margin:0;font-size:12px;color:#52525b;">You received this because you submitted a message through our contact form.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

/**
 * Builds a plain-text fallback for the confirmation email.
 *
 * @param name    - The user's name from the form.
 * @param message - The original message they submitted.
 */
export function buildTextEmail(name: string, message: string): string {
    return `Hi ${name},\n\nWe've received your message and will get back to you as soon as possible.\nBelow is a copy of what you sent us:\n\n---\n${message}\n---\n\n— AhaSend`;
}
