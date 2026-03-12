import { NextResponse, type NextRequest } from "next/server";
import { sendEmail, buildHtmlEmail, buildTextEmail } from "@/app/lib/email";

// ─── Constants ───────────────────────────────────────────────────────

const FROM_EMAIL = "Iroro@email.importationbootcampwithfoma.com";
const FROM_NAME = "AhaSend Blog";
const SUBJECT = "We received your message";

// ─── Validation ──────────────────────────────────────────────────────

/**
 * Basic email format check.
 *
 * @param email - The email string to validate.
 * @returns True if the format looks valid.
 */
function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Validates the raw form payload and returns typed fields or an error.
 *
 * @param body - The parsed JSON body from the request.
 * @returns An object with either `data` or `error`.
 */
function validatePayload(body: unknown): {
    data?: { name: string; email: string; message: string };
    error?: string;
} {
    const { name, email, message } = (body ?? {}) as Record<string, unknown>;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
        return { error: "Name is required." };
    }
    if (!email || typeof email !== "string" || !isValidEmail(email.trim())) {
        return { error: "A valid email address is required." };
    }
    if (!message || typeof message !== "string" || message.trim().length === 0) {
        return { error: "Message is required." };
    }

    return {
        data: {
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
        },
    };
}

// ─── Route Handler ───────────────────────────────────────────────────

/**
 * POST /api/contact
 *
 * Accepts { name, email, message } and sends a confirmation
 * email to the user via the AhaSend API.
 */
export async function POST(req: NextRequest) {
    try {
        const body: unknown = await req.json();
        const { data, error } = validatePayload(body);

        if (error || !data) {
            return NextResponse.json({ error }, { status: 400 });
        }

        const result = await sendEmail({
            from: { email: FROM_EMAIL || "hello@yourdomain.com", name: FROM_NAME || "Your Name" },
            recipients: [{ email: data.email, name: data.name }],
            subject: SUBJECT,
            html_content: buildHtmlEmail(data.name, data.message),
            text_content: buildTextEmail(data.name, data.message),
        });

        if (result.status === "failed") {
            return NextResponse.json(
                { error: result.error ?? "Email delivery failed." },
                { status: 502 }
            );
        }

        return NextResponse.json({ success: true, messageId: result.id });
    } catch (err) {
        console.error("[contact] Failed to send email:", err);
        return NextResponse.json(
            { error: "Something went wrong. Please try again later." },
            { status: 500 }
        );
    }
}
