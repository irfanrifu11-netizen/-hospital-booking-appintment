export type AppointmentStatus =
  | "Requested"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  "Requested",
  "Confirmed",
  "Completed",
  "Cancelled",
];

export const PAYMENT_METHODS = [
  "Cash at hospital",
  "Card at hospital",
  "UPI at hospital",
] as const;

export interface Appointment {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  age: string;
  gender: string;
  paymentMethod?: string;
  doctor: string;
  date: string;
  time: string;
  message: string;
  status: AppointmentStatus;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function offsetISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function titleCaseStatus(value: unknown): AppointmentStatus {
  const text = String(value ?? "").trim();
  if (!text) return "Requested";
  const lower = text.toLowerCase();
  if (lower === "requested" || lower === "pending") return "Requested";
  if (lower === "confirmed" || lower === "approved") return "Confirmed";
  if (lower === "completed" || lower === "done" || lower === "visited") {
    return "Completed";
  }
  if (lower === "cancelled" || lower === "canceled") return "Cancelled";
  return "Requested";
}

export function statusClass(status: string): string {
  const value = status.toLowerCase();
  if (value === "confirmed") return "confirmed";
  if (value === "completed") return "completed";
  if (value === "cancelled" || value === "canceled") return "cancelled";
  return "requested";
}

export function normalizeRow(
  item: Record<string, unknown>,
  index: number
): Appointment {
  const row = item || {};
  return {
    id: String(row.id ?? row.appointmentId ?? `CP${index + 1}`),
    createdAt: String(row.createdAt ?? row.timestamp ?? ""),
    name: String(row.name ?? "").trim(),
    phone: String(row.phone ?? "").trim(),
    email: String(row.email ?? "").trim(),
    age: String(row.age ?? "").trim(),
    gender: String(row.gender ?? "").trim(),
    paymentMethod: String(row.paymentMethod ?? row.paymentmethod ?? "").trim(),
    doctor: String(row.doctor ?? "").trim(),
    date: String(row.date ?? "").trim(),
    time: String(row.time ?? "").trim(),
    message: String(row.message ?? row.reason ?? "").trim(),
    status: titleCaseStatus(row.status),
  };
}

export function sortAppointments(list: Appointment[]): Appointment[] {
  return list.slice().sort((a, b) => {
    const left = `${a.date || ""} ${a.createdAt || ""}`;
    const right = `${b.date || ""} ${b.createdAt || ""}`;
    return right.localeCompare(left);
  });
}

export function formatDate(value: string): string {
  if (!value) return "Not set";
  const text = String(value);
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value: string): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function demoAppointments(): Appointment[] {
  const now = Date.now();
  return [
    {
      id: "CP2401001",
      createdAt: new Date(now - 35 * 60000).toISOString(),
      name: "Ananya Sharma",
      phone: "9876543210",
      email: "ananya.sharma@example.com",
      age: "32",
      gender: "Female",
      doctor: "Dr. Meera Iyer - Cardiologist",
      date: todayISO(),
      time: "10:00 AM",
      message: "Episode of chest discomfort while climbing stairs.",
      status: "Confirmed",
    },
    {
      id: "CP2401002",
      createdAt: new Date(now - 2 * 3600000).toISOString(),
      name: "Rahul Verma",
      phone: "9812345678",
      email: "rahul.verma@example.com",
      age: "45",
      gender: "Male",
      doctor: "Dr. Vikram Desai - Orthopedic Surgeon",
      date: todayISO(),
      time: "11:30 AM",
      message: "Knee pain after a fall last week.",
      status: "Requested",
    },
    {
      id: "CP2401003",
      createdAt: new Date(now - 5 * 3600000).toISOString(),
      name: "Meera Nair",
      phone: "9900112233",
      email: "meera.nair@example.com",
      age: "28",
      gender: "Female",
      doctor: "Dr. Ananya Sharma - Pediatrician",
      date: todayISO(),
      time: "02:15 PM",
      message: "Recurring fever for the last three days.",
      status: "Confirmed",
    },
    {
      id: "CP2401004",
      createdAt: new Date(now - 26 * 3600000).toISOString(),
      name: "Kabir Singh",
      phone: "9765432109",
      email: "kabir.singh@example.com",
      age: "51",
      gender: "Male",
      doctor: "Dr. Rohan Kapoor - Dermatologist",
      date: offsetISO(1),
      time: "09:30 AM",
      message: "Persistent skin rash on the arms.",
      status: "Requested",
    },
    {
      id: "CP2401005",
      createdAt: new Date(now - 30 * 3600000).toISOString(),
      name: "Fatima Ali",
      phone: "9845098450",
      email: "fatima.ali@example.com",
      age: "36",
      gender: "Female",
      doctor: "Dr. Arjun Mehta - General Physician",
      date: offsetISO(1),
      time: "04:00 PM",
      message: "Annual health check-up and blood work.",
      status: "Confirmed",
    },
    {
      id: "CP2401006",
      createdAt: new Date(now - 50 * 3600000).toISOString(),
      name: "Arjun Menon",
      phone: "9700123456",
      email: "arjun.menon@example.com",
      age: "60",
      gender: "Male",
      doctor: "Dr. Neha Kulkarni - Neurologist",
      date: offsetISO(-1),
      time: "12:00 PM",
      message: "Follow-up for migraine treatment.",
      status: "Completed",
    },
    {
      id: "CP2401007",
      createdAt: new Date(now - 74 * 3600000).toISOString(),
      name: "Sneha Kulkarni",
      phone: "9632587410",
      email: "sneha.kulkarni@example.com",
      age: "24",
      gender: "Female",
      doctor: "Dr. Meera Iyer - Cardiologist",
      date: offsetISO(-2),
      time: "03:45 PM",
      message: "Cancelled due to travel.",
      status: "Cancelled",
    },
    {
      id: "CP2401008",
      createdAt: new Date(now - 96 * 3600000).toISOString(),
      name: "Vikram Desai",
      phone: "9555123456",
      email: "vikram.desai@example.com",
      age: "41",
      gender: "Male",
      doctor: "Dr. Arjun Mehta - General Physician",
      date: offsetISO(2),
      time: "10:45 AM",
      message: "Blood pressure review and medication refill.",
      status: "Confirmed",
    },
  ];
}
