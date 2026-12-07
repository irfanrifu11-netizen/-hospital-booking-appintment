"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminLoginModal({ open, onClose }: AdminLoginModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError("");
    setPassword("");
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        setError(result.message || "Incorrect password. Please try again.");
        inputRef.current?.select();
        return;
      }

      onClose();
      router.push("/admin");
    } catch {
      setError("Could not sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login-modal" id="admin-login-modal">
      <div className="admin-login-backdrop" onClick={onClose} />
      <div
        className="admin-login-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
      >
        <button
          className="admin-login-close"
          type="button"
          onClick={onClose}
          aria-label="Close admin login"
        >
          <Icon name="close" />
        </button>
        <span className="admin-login-badge">
          <Icon name="shield" />
        </span>
        <h2 id="admin-login-title">Staff sign in</h2>
        <p>Enter the admin password to open the staff dashboard.</p>
        <form id="admin-login-form" onSubmit={handleSubmit} noValidate>
          <label className="admin-login-field">
            <span>Admin password</span>
            <input
              ref={inputRef}
              type="password"
              id="admin-login-password"
              name="password"
              placeholder="Enter password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error ? (
            <p className="admin-login-status" role="alert">
              {error}
            </p>
          ) : null}
          <button
            className="btn btn-primary btn-block"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign in"}
            <Icon name="arrow" />
          </button>
        </form>
        <Link className="admin-login-back" href="/admin" onClick={onClose}>
          Open full staff page <Icon name="arrow" />
        </Link>
      </div>
    </div>
  );
}
