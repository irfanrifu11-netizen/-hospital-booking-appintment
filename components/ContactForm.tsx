"use client";

import { useState } from "react";
import { Icon } from "@/components/Icons";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus({
        type: "error",
        text: "Please complete your name, email and message.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: subject.trim(),
          message: trimmedMessage,
        }),
      });
      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        setStatus({
          type: "error",
          text: result.message || "Could not send message. Please try again.",
        });
        return;
      }

      setStatus({
        type: "success",
        text:
          result.message ||
          `Thank you, ${trimmedName.split(" ")[0]}. We will reply within one business day.`,
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus({
        type: "error",
        text: "Could not send message right now. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      id="contact-form"
      onSubmit={handleSubmit}
      noValidate
      style={{ marginTop: "24px" }}
    >
      <div className="form-grid">
        <label className="field">
          <span>
            Your name <span className="req">*</span>
          </span>
          <input
            type="text"
            name="name"
            placeholder="John Doe"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>
            Email <span className="req">*</span>
          </span>
          <input
            type="email"
            name="email"
            placeholder="john@gmail.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="field field-full">
          <span>Subject</span>
          <input
            type="text"
            name="subject"
            placeholder="Booking question, report, feedback..."
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </label>

        <label className="field field-full">
          <span>
            Message <span className="req">*</span>
          </span>
          <textarea
            name="message"
            placeholder="How can we help?"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            required
          />
        </label>
      </div>

      {status ? (
        <p
          className={`form-status ${
            status.type === "success" ? "is-success" : "is-error"
          }`}
          id="contact-status"
          role="status"
        >
          {status.text}
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={submitting}
        style={{ marginTop: "22px" }}
      >
        <Icon name="mail" />
        {submitting ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
