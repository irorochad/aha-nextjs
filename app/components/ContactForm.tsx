import type { FormEvent } from "react";

/** Props for ContactForm */
interface ContactFormProps {
    /** Called when the form is submitted. */
    onSubmit: (e: FormEvent<HTMLFormElement>) => void;
    /** Whether the form is currently submitting. */
    isLoading?: boolean;
    /** An error message to display above the submit button. */
    error?: string | null;
}

const inputClasses = [
    "w-full rounded-lg border px-4 py-3 text-sm text-white placeholder-zinc-500",
    "font-mono focus-ring",
].join(" ");

const inputStyle = {
    backgroundColor: "var(--input-bg)",
    borderColor: "var(--input-border)",
};

/**
 * Renders the name / email / message contact form fields with a submit button.
 */
export default function ContactForm({
    onSubmit,
    isLoading = false,
    error = null,
}: ContactFormProps) {
    return (
        <form onSubmit={onSubmit} className="space-y-5">
            {/* Name */}
            <div>
                <label
                    htmlFor="name"
                    className="mb-1.5 block text-xs font-medium tracking-wide uppercase"
                    style={{ color: "var(--muted)" }}
                >
                    Name
                </label>
                <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    placeholder="Jane Doe"
                    className={inputClasses}
                    style={inputStyle}
                    disabled={isLoading}
                />
            </div>

            {/* Email */}
            <div>
                <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-medium tracking-wide uppercase"
                    style={{ color: "var(--muted)" }}
                >
                    Email
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="jane@example.com"
                    className={inputClasses}
                    style={inputStyle}
                    disabled={isLoading}
                />
            </div>

            {/* Message */}
            <div>
                <label
                    htmlFor="message"
                    className="mb-1.5 block text-xs font-medium tracking-wide uppercase"
                    style={{ color: "var(--muted)" }}
                >
                    Message
                </label>
                <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Your message..."
                    className={`${inputClasses} resize-none`}
                    style={inputStyle}
                    disabled={isLoading}
                />
            </div>

            {/* Error */}
            {error && (
                <p className="rounded-lg px-4 py-2.5 text-sm text-red-400 bg-red-400/10 border border-red-400/20">
                    {error}
                </p>
            )}

            {/* Submit */}
            <button
                type="submit"
                disabled={isLoading}
                className="w-full cursor-pointer rounded-lg py-3 text-sm font-semibold tracking-wide text-black transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: "var(--accent)" }}
                onMouseEnter={(e) => {
                    if (!isLoading)
                        e.currentTarget.style.backgroundColor = "var(--accent-hover)";
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "var(--accent)";
                }}
            >
                {isLoading ? "Sending..." : "Send message →"}
            </button>

            <p
                className="text-center font-mono text-[11px]"
                style={{ color: "var(--muted)" }}
            >
                We typically respond within 24 hours.
            </p>
        </form>
    );
}
