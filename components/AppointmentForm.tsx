"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import {
  APPOINTMENT_DOCTOR_OPTIONS,
  DEPARTMENT_DOCTORS,
  TIME_SLOTS,
} from "@/lib/doctors";
import { PAYMENT_METHODS, todayISO } from "@/lib/appointments";

interface AppointmentFormProps {
  initialDoctor?: string;
  initialDate?: string;
  initialDepartment?: string;
}

export function AppointmentForm({
  initialDoctor = "",
  initialDate = "",
  initialDepartment = "",
}: AppointmentFormProps) {
  const resolvedDoctor = useMemo(() => {
    if (
      initialDoctor &&
      APPOINTMENT_DOCTOR_OPTIONS.includes(initialDoctor)
    ) {
      return initialDoctor;
    }
    if (initialDepartment && DEPARTMENT_DOCTORS[initialDepartment]) {
      return DEPARTMENT_DOCTORS[initialDepartment];
    }
    return "";
  }, [initialDoctor, initialDepartment]);

  const [minDate, setMinDate] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMinDate(todayISO());
  }, []);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [doctor, setDoctor] = useState(resolvedDoctor);
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<{
    appointmentId: string;
    summary: string;
  } | null>(null);

  function clearError() {
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      age: age.trim(),
      gender: gender.trim(),
      paymentMethod: paymentMethod.trim(),
      doctor: doctor.trim(),
      date: date.trim(),
      time: time.trim(),
      message: message.trim(),
    };

    if (!payload.name) {
      setError("Please enter your full name.");
      return;
    }
    if (payload.phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!payload.doctor) {
      setError("Please choose a doctor.");
      return;
    }
    if (
      !PAYMENT_METHODS.includes(
        payload.paymentMethod as (typeof PAYMENT_METHODS)[number]
      )
    ) {
      setError("Please choose a payment method.");
      return;
    }
    if (!payload.date) {
      setError("Please choose an appointment date.");
      return;
    }
    if (payload.date < todayISO()) {
      setError("Please choose today or a future date.");
      return;
    }
    if (!payload.time) {
      setError("Please choose an appointment time.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
        appointmentId?: string;
      };

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to book the appointment.");
        return;
      }

      setSuccessData({
        appointmentId: result.appointmentId || "Pending confirmation",
        summary: `${payload.name} with ${payload.doctor} on ${payload.date} at ${payload.time}. Payment preference: ${payload.paymentMethod}.`,
      });

      setName("");
      setPhone("");
      setEmail("");
      setAge("");
      setGender("");
      setPaymentMethod("");
      setDoctor("");
      setDate("");
      setTime("");
      setMessage("");

      window.setTimeout(() => {
        successRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 40);
    } catch {
      setError(
        "Could not reach the booking service. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleBookAgain() {
    setSuccessData(null);
    setError("");
    setDoctor(resolvedDoctor);
    setDate(initialDate);
  }

  return (
    <div className="panel">
      {!successData ? (
        <div id="booking-form-wrap">
          <h2 style={{ fontSize: "24px" }}>Appointment details</h2>
          <p
            style={{
              marginTop: "8px",
              color: "var(--muted)",
              fontSize: "14px",
            }}
          >
            Fields marked with{" "}
            <span style={{ color: "var(--accent)" }}>*</span> are required.
          </p>

          <form
            id="appointment-form"
            className={loading ? "is-loading" : undefined}
            onSubmit={handleSubmit}
            onInput={clearError}
            noValidate
            style={{ marginTop: "24px" }}
          >
            <div className="form-grid">
              <label className="field">
                <span>
                  Full name <span className="req">*</span>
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
                  Phone number <span className="req">*</span>
                </span>
                <input
                  type="tel"
                  name="phone"
                  placeholder="9876543210"
                  autoComplete="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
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

              <label className="field">
                <span>Age</span>
                <input
                  type="number"
                  name="age"
                  min={0}
                  max={120}
                  placeholder="25"
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                />
              </label>

              <label className="field">
                <span>Gender</span>
                <select
                  name="gender"
                  value={gender}
                  onChange={(event) => setGender(event.target.value)}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label className="field">
                <span>
                  Payment method <span className="req">*</span>
                </span>
                <select
                  name="paymentMethod"
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                  required
                >
                  <option value="">Select payment method</option>
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
                <small className="field-hint">
                  Payment is collected at the hospital.
                </small>
              </label>

              <label className="field">
                <span>
                  Doctor <span className="req">*</span>
                </span>
                <select
                  name="doctor"
                  id="doctor"
                  value={doctor}
                  onChange={(event) => setDoctor(event.target.value)}
                  required
                >
                  <option value="">Select a doctor</option>
                  {APPOINTMENT_DOCTOR_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>
                  Appointment date <span className="req">*</span>
                </span>
                <input
                  type="date"
                  name="date"
                  id="date"
                  min={minDate}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  required
                />
              </label>

              <label className="field">
                <span>
                  Appointment time <span className="req">*</span>
                </span>
                <select
                  name="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  required
                >
                  <option value="">Select a time</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field field-full">
                <span>Reason for visit (optional)</span>
                <textarea
                  name="message"
                  placeholder="Regular health checkup, symptoms, or anything we should know."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </label>
            </div>

            {error ? (
              <p className="form-status is-error" id="form-status" role="status">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              <span className="spinner" aria-hidden="true" />
              <span className="btn-label">Confirm appointment</span>
              <Icon name="arrow" />
            </button>

            <p
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                marginTop: "16px",
                fontSize: "11px",
                color: "var(--muted-2)",
              }}
            >
              <Icon name="shield" />
              Your details are used only to manage this appointment.
            </p>
          </form>
        </div>
      ) : (
        <div
          className="booking-success"
          id="booking-success"
          ref={successRef}
        >
          <span className="success-icon">
            <Icon name="check" />
          </span>
          <h2>Appointment requested</h2>
          <p>
            Our clinic team will confirm your appointment shortly. Please keep
            your phone nearby.
          </p>
          <span className="booking-id" id="success-id">
            {successData.appointmentId}
          </span>
          <p className="booking-summary" id="success-summary">
            {successData.summary}
          </p>
          <button
            type="button"
            className="btn btn-ghost"
            id="book-again"
            onClick={handleBookAgain}
            style={{ marginTop: "22px" }}
          >
            Book another appointment
          </button>
        </div>
      )}
    </div>
  );
}
