"use client";

import { useState, type FormEvent } from "react";
import ContactForm from "./components/ContactForm";

/** Shape returned by the /api/contact endpoint. */
interface ApiResponse {
  success?: boolean;
  error?: string;
}

/**
 * Home page — renders the AhaSend contact form and handles
 * submission to the /api/contact route.
 */
export default function Home() {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Posts the form data to /api/contact and transitions to
   * the success state on a 2xx response.
   */
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
        }),
      });

      const data: ApiResponse = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Network error — please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <main className="w-full max-w-md">
        {/* Header */}
        <header className="mb-10 text-center">
          <p
            className="mb-3 font-mono text-xs tracking-widest uppercase"
            style={{ color: "var(--accent)" }}
          >
            AhaSend
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Get in touch
          </h1>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            Have a question or want to work together? Drop us a message.
          </p>
        </header>

        {submitted ? (
          <SuccessMessage />
        ) : (
          <ContactForm
            onSubmit={handleSubmit}
            isLoading={isLoading}
            error={error}
          />
        )}
      </main>
    </div>
  );
}

/**
 * Shown after successful form submission.
 */
function SuccessMessage() {
  return (
    <div
      className="rounded-xl border p-8 text-center"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "var(--input-bg)",
      }}
    >
      <div
        className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: "rgba(34, 211, 238, 0.1)" }}
      >
        <svg
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
          stroke="var(--accent)"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      <h2 className="text-lg font-medium text-white">Message sent</h2>
      <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
        Check your inbox — we&apos;ve sent you a confirmation.
      </p>
    </div>
  );
}
