"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import {
  APPOINTMENT_STATUSES,
  demoAppointments,
  formatDate,
  formatDateTime,
  normalizeRow,
  sortAppointments,
  statusClass,
  titleCaseStatus,
  todayISO,
  type Appointment,
  type AppointmentStatus,
} from "@/lib/appointments";

type ViewFilter =
  | "all"
  | "today"
  | "requested"
  | "confirmed"
  | "completed"
  | "cancelled";

const VIEW_TITLES: Record<ViewFilter, string> = {
  all: "Appointments",
  today: "Today's appointments",
  requested: "Appointment requests",
  confirmed: "Confirmed appointments",
  completed: "Completed appointments",
  cancelled: "Cancelled appointments",
};

function csvCell(value: unknown): string {
  const text = String(value ?? "").replace(/"/g, '""');
  return `"${text}"`;
}

interface AdminDashboardProps {
  initialAuthenticated: boolean;
}

export function AdminDashboard({ initialAuthenticated }: AdminDashboardProps) {
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [demo, setDemo] = useState(false);
  const [loading, setLoading] = useState(initialAuthenticated);
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<ViewFilter>("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<Appointment | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const passwordInputRef = useRef<HTMLInputElement>(null);
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const requestTokenRef = useRef(0);

  useEffect(() => {
    document.body.classList.add("admin-body");
    return () => {
      document.body.classList.remove("admin-body");
    };
  }, []);

  useEffect(() => {
    if (!authed) {
      const timer = window.setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [authed]);

  useEffect(() => {
    if (!selectedRow) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    modalCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedRow(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedRow]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const loadAppointments = useCallback(async () => {
    const token = ++requestTokenRef.current;
    setLoading(true);

    try {
      const response = await fetch(`/api/appointments?_=${Date.now()}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        if (token !== requestTokenRef.current) return;
        setAuthed(false);
        setAppointments([]);
        setLoading(false);
        return;
      }

      const data = (await response.json()) as {
        success?: boolean;
        appointments?: Appointment[];
        message?: string;
      };

      if (token !== requestTokenRef.current) return;

      if (!response.ok || data.success !== true || !Array.isArray(data.appointments)) {
        setAppointments(
          sortAppointments(
            demoAppointments().map((item, idx) =>
              normalizeRow(item as unknown as Record<string, unknown>, idx)
            )
          )
        );
        setDemo(true);
        setNotice(
          data.message ||
            "Live appointments are not available yet. Showing sample data until the Apps Script backend is updated and redeployed."
        );
        setLoading(false);
        return;
      }

      setAppointments(sortAppointments(data.appointments));
      setDemo(false);
      setNotice("");
      setLoading(false);
    } catch {
      if (token !== requestTokenRef.current) return;
      setAppointments(
        sortAppointments(
          demoAppointments().map((item, idx) =>
            normalizeRow(item as unknown as Record<string, unknown>, idx)
          )
        )
      );
      setDemo(true);
      setNotice(
        "Live appointments are not available yet. Showing sample data until the Apps Script backend is updated and redeployed."
      );
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      void loadAppointments();
    }
  }, [authed, loadAppointments]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setLoggingIn(true);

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
        setLoginError(
          result.message || "Incorrect password. Please try again."
        );
        passwordInputRef.current?.select();
        return;
      }

      setPassword("");
      setAuthed(true);
    } catch {
      setLoginError("Could not sign in right now. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    setAuthed(false);
    setAppointments([]);
    setDemo(false);
    setNotice("");
    setSelectedRow(null);
  }

  async function handleStatusChange(
    id: string,
    nextValue: string
  ) {
    const nextStatus: AppointmentStatus = titleCaseStatus(nextValue);

    if (demo) {
      setAppointments((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, status: nextStatus } : row
        )
      );
      showToast(`Status updated to ${nextStatus} (sample data).`);
      return;
    }

    setUpdatingId(id);
    try {
      const response = await fetch("/api/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId: id, status: nextStatus }),
      });
      const data = (await response.json()) as { success?: boolean };

      if (!response.ok || !data?.success) {
        showToast("Could not update status. Please try again.", true);
        return;
      }

      setAppointments((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, status: nextStatus } : row
        )
      );
      showToast(`Status updated to ${nextStatus}.`);
    } catch {
      showToast("Could not update status. Please try again.", true);
    } finally {
      setUpdatingId(null);
    }
  }

  const stats = useMemo(() => {
    const today = todayISO();
    let todayCount = 0;
    let requested = 0;
    let confirmed = 0;

    for (const row of appointments) {
      if (row.date === today) todayCount += 1;
      if (row.status === "Requested") requested += 1;
      if (row.status === "Confirmed") confirmed += 1;
    }

    return {
      total: appointments.length,
      today: todayCount,
      requested,
      confirmed,
    };
  }, [appointments]);

  const filteredRows = useMemo(() => {
    const today = todayISO();
    const query = search.trim().toLowerCase();

    return appointments.filter((row) => {
      switch (view) {
        case "today":
          if (row.date !== today) return false;
          break;
        case "requested":
          if (row.status !== "Requested") return false;
          break;
        case "confirmed":
          if (row.status !== "Confirmed") return false;
          break;
        case "completed":
          if (row.status !== "Completed") return false;
          break;
        case "cancelled":
          if (row.status !== "Cancelled") return false;
          break;
        default:
          break;
      }

      if (statusFilter !== "all" && row.status !== statusFilter) {
        return false;
      }

      if (!query) return true;
      const haystack = [
        row.id,
        row.name,
        row.phone,
        row.email,
        row.doctor,
        row.status,
        row.date,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [appointments, view, statusFilter, search]);

  function exportCsv() {
    if (!filteredRows.length) {
      showToast("There are no appointments to export.", true);
      return;
    }

    const header = [
      "Appointment ID",
      "Booked On",
      "Patient",
      "Age",
      "Gender",
      "Payment Method",
      "Phone",
      "Email",
      "Doctor",
      "Date",
      "Time",
      "Status",
      "Reason",
    ];

    const lines = [header.map(csvCell).join(",")];
    for (const row of filteredRows) {
      lines.push(
        [
          row.id,
          formatDateTime(row.createdAt),
          row.name,
          row.age,
          row.gender,
          row.paymentMethod,
          row.phone,
          row.email,
          row.doctor,
          row.date,
          row.time,
          row.status,
          row.message,
        ]
          .map(csvCell)
          .join(",")
      );
    }

    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `appointments-${todayISO()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    showToast(`Exported ${filteredRows.length} appointment(s).`);
  }

  if (!authed) {
    return (
      <div className="admin-login" id="admin-login">
        <div className="admin-login-card">
          <Link className="brand" href="/">
            <span className="brand-mark">
              <Icon name="plus" />
            </span>
            <span className="brand-text">
              <span className="brand-name">Baby Memorial</span>
              <span className="brand-sub">Hospital</span>
            </span>
          </Link>
          <h1>Staff sign in</h1>
          <p>Enter the admin password to manage patient appointments.</p>
          <form id="login-form" onSubmit={handleLogin} noValidate>
            <label className="field">
              <span>Admin password</span>
              <input
                ref={passwordInputRef}
                type="password"
                id="admin-password"
                name="password"
                placeholder="Enter password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {loginError ? (
              <p className="form-status is-error" id="login-status" role="alert">
                {loginError}
              </p>
            ) : null}
            <button
              className="btn btn-primary btn-block"
              type="submit"
              disabled={loggingIn}
            >
              {loggingIn ? "Signing in..." : "Sign in"}
              <Icon name="arrow" />
            </button>
          </form>
          <div className="admin-login-foot">
            <Link href="/">Back to website</Link>
            <Link href="/appointment">Book appointment</Link>
          </div>
          <div className="admin-security">
            <Icon name="shield" />
            <span>Authorised staff only. Activity may be logged.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="admin-shell" id="admin-shell">
        <aside className="admin-sidebar">
          <Link className="brand" href="/">
            <span className="brand-mark">
              <Icon name="plus" />
            </span>
            <span className="brand-text">
              <span className="brand-name">Baby Memorial</span>
              <span className="brand-sub">Hospital</span>
            </span>
          </Link>

          <nav
            className="admin-nav"
            id="admin-nav"
            aria-label="Dashboard sections"
          >
            <span className="admin-nav-label">Appointments</span>
            <button
              className={view === "all" ? "is-active" : undefined}
              type="button"
              onClick={() => setView("all")}
            >
              <Icon name="grid" />
              Overview
              <span className="count">{stats.total}</span>
            </button>
            <button
              className={view === "today" ? "is-active" : undefined}
              type="button"
              onClick={() => setView("today")}
            >
              <Icon name="calendar" />
              Today
              <span className="count">{stats.today}</span>
            </button>
            <button
              className={view === "requested" ? "is-active" : undefined}
              type="button"
              onClick={() => setView("requested")}
            >
              <Icon name="clock" />
              Requests
              <span className="count">{stats.requested}</span>
            </button>
            <button
              className={view === "confirmed" ? "is-active" : undefined}
              type="button"
              onClick={() => setView("confirmed")}
            >
              <Icon name="check-circle" />
              Confirmed
              <span className="count">{stats.confirmed}</span>
            </button>
            <button
              className={view === "completed" ? "is-active" : undefined}
              type="button"
              onClick={() => setView("completed")}
            >
              <Icon name="check" />
              Completed
            </button>
            <button
              className={view === "cancelled" ? "is-active" : undefined}
              type="button"
              onClick={() => setView("cancelled")}
            >
              <Icon name="close" />
              Cancelled
            </button>
          </nav>

          <div className="admin-sidebar-foot">
            <Link href="/">
              <Icon name="arrow" />
              View website
            </Link>
            <button type="button" onClick={handleLogout}>
              <Icon name="logout" />
              Sign out
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <header className="admin-topbar">
            <div>
              <p className="admin-eyebrow">Dashboard</p>
              <h1 id="page-title">{VIEW_TITLES[view]}</h1>
            </div>
            <div className="admin-topbar-actions">
              <button
                className="btn btn-ghost"
                id="refresh-btn"
                type="button"
                onClick={() => void loadAppointments()}
              >
                <Icon name="refresh" />
                Refresh
              </button>
              <button
                className="btn btn-ghost"
                id="export-btn"
                type="button"
                onClick={exportCsv}
              >
                <Icon name="download" />
                Export CSV
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={handleLogout}
              >
                <Icon name="logout" />
                Sign out
              </button>
            </div>
          </header>

          {notice ? (
            <div className="admin-notice" id="data-notice">
              <Icon name="shield" />
              <span id="data-notice-text">{notice}</span>
            </div>
          ) : null}

          <section className="admin-stats" aria-label="Appointment summary">
            <div className="admin-stat">
              <span className="admin-stat-icon">
                <Icon name="calendar" />
              </span>
              <div>
                <strong id="stat-total">{stats.total}</strong>
                <span>Total appointments</span>
              </div>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-icon">
                <Icon name="clock" />
              </span>
              <div>
                <strong id="stat-today">{stats.today}</strong>
                <span>Scheduled today</span>
              </div>
            </div>
            <div className="admin-stat is-warn">
              <span className="admin-stat-icon">
                <Icon name="activity" />
              </span>
              <div>
                <strong id="stat-requested">{stats.requested}</strong>
                <span>Awaiting review</span>
              </div>
            </div>
            <div className="admin-stat is-ok">
              <span className="admin-stat-icon">
                <Icon name="check-circle" />
              </span>
              <div>
                <strong id="stat-confirmed">{stats.confirmed}</strong>
                <span>Confirmed</span>
              </div>
            </div>
          </section>

          <section className="admin-panel" aria-label="Appointment list">
            <div className="admin-toolbar">
              <div className="admin-search">
                <Icon name="search" />
                <input
                  id="search-input"
                  type="search"
                  placeholder="Search patient, phone, doctor or ID..."
                  aria-label="Search appointments"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <select
                id="status-filter"
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                {APPOINTMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <button
                className="btn btn-soft"
                id="refresh-btn-2"
                type="button"
                onClick={() => void loadAppointments()}
              >
                <Icon name="refresh" />
                Refresh
              </button>
            </div>

            <div className="admin-table-wrap">
              {loading ? (
                <div className="admin-loading" id="admin-loading">
                  Loading appointments...
                </div>
              ) : !filteredRows.length ? (
                <div className="admin-empty" id="admin-empty">
                  {appointments.length
                    ? "No appointments match your filters."
                    : "No appointments have been booked yet."}
                </div>
              ) : (
                <table className="admin-table" id="appointments-table">
                  <thead>
                    <tr>
                      <th>Appointment</th>
                      <th>Patient</th>
                      <th>Contact</th>
                      <th>Doctor</th>
                      <th>Scheduled</th>
                      <th>Status</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody id="appointments-body">
                    {filteredRows.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <span className="admin-id">{row.id}</span>
                        </td>
                        <td className="admin-patient">
                          <strong>{row.name || "Unnamed patient"}</strong>
                          <span>{row.email || "No email"}</span>
                        </td>
                        <td>{row.phone || "Not provided"}</td>
                        <td>{row.doctor || "Not selected"}</td>
                        <td>
                          {formatDate(row.date)}
                          <span className="admin-appt-time">
                            {row.time || "Time not set"}
                          </span>
                        </td>
                        <td>
                          <select
                            className={`admin-status is-${statusClass(row.status)}`}
                            value={row.status}
                            disabled={updatingId === row.id}
                            aria-label={`Update status for ${row.name || "patient"}`}
                            onChange={(event) =>
                              void handleStatusChange(row.id, event.target.value)
                            }
                          >
                            {APPOINTMENT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            className="admin-view-btn"
                            type="button"
                            onClick={() => setSelectedRow(row)}
                            aria-label={`View appointment ${row.id}`}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </main>
      </div>

      {selectedRow ? (
        <div
          className="admin-modal"
          id="detail-modal"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRow(null);
            }
          }}
        >
          <div
            className="admin-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
          >
            <div className="admin-modal-head">
              <div>
                <h2 id="detail-title">{selectedRow.name || "Appointment"}</h2>
                <p id="detail-id">{selectedRow.id}</p>
              </div>
              <button
                ref={modalCloseRef}
                className="admin-modal-close"
                id="detail-close"
                type="button"
                onClick={() => setSelectedRow(null)}
                aria-label="Close appointment details"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="admin-detail-grid" id="detail-grid">
              <div className="admin-detail">
                <span>Status</span>
                <strong>
                  <span
                    className={`admin-status is-${statusClass(selectedRow.status)}`}
                  >
                    {selectedRow.status}
                  </span>
                </strong>
              </div>
              <div className="admin-detail">
                <span>Booked on</span>
                <strong>{formatDateTime(selectedRow.createdAt)}</strong>
              </div>
              <div className="admin-detail">
                <span>Phone</span>
                <strong>
                  {selectedRow.phone ? (
                    <a href={`tel:${selectedRow.phone}`}>{selectedRow.phone}</a>
                  ) : (
                    "Not provided"
                  )}
                </strong>
              </div>
              <div className="admin-detail">
                <span>Email</span>
                <strong>
                  {selectedRow.email ? (
                    <a href={`mailto:${selectedRow.email}`}>
                      {selectedRow.email}
                    </a>
                  ) : (
                    "Not provided"
                  )}
                </strong>
              </div>
              <div className="admin-detail">
                <span>Age</span>
                <strong>{selectedRow.age || "Not provided"}</strong>
              </div>
              <div className="admin-detail">
                <span>Gender</span>
                <strong>{selectedRow.gender || "Not provided"}</strong>
              </div>
              <div className="admin-detail">
                <span>Payment method</span>
                <strong>{selectedRow.paymentMethod || "Not provided"}</strong>
              </div>
              <div className="admin-detail">
                <span>Doctor</span>
                <strong>{selectedRow.doctor || "Not selected"}</strong>
              </div>
              <div className="admin-detail">
                <span>Scheduled</span>
                <strong>
                  {formatDate(selectedRow.date)} at{" "}
                  {selectedRow.time || "time not set"}
                </strong>
              </div>
              <div className="admin-detail admin-detail-full">
                <span>Reason for visit</span>
                <p>
                  {selectedRow.message || "No additional notes provided."}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div
          className={`admin-toast${toast.isError ? " is-error" : ""}`}
          id="admin-toast"
          role="status"
        >
          {toast.message}
        </div>
      ) : null}
    </>
  );
}
