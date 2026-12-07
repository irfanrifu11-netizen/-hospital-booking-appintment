import { NextResponse } from "next/server";
import {
  normalizeRow,
  sortAppointments,
  titleCaseStatus,
  todayISO,
  PAYMENT_METHODS,
} from "@/lib/appointments";
import { getScriptUrl, isAdminAuthenticated } from "@/lib/server/config";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const scriptUrl = getScriptUrl();
  if (!scriptUrl) {
    return NextResponse.json(
      {
        success: false,
        fallback: true,
        message:
          "The booking service is not configured. Showing sample appointments for preview.",
      },
      { status: 503 }
    );
  }

  const separator = scriptUrl.includes("?") ? "&" : "?";
  const url = `${scriptUrl}${separator}action=appointments&_=${Date.now()}`;

  try {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "follow",
    });
    const text = await response.text();
    const data = JSON.parse(text) as {
      success?: boolean;
      appointments?: Record<string, unknown>[];
    };

    if (!data || data.success !== true || !Array.isArray(data.appointments)) {
      throw new Error("unsupported-response");
    }

    const appointments = sortAppointments(
      data.appointments.map((row, index) => normalizeRow(row, index))
    );

    return NextResponse.json({ success: true, appointments });
  } catch {
    return NextResponse.json(
      {
        success: false,
        fallback: true,
        message:
          "Live appointments are not available yet. Showing sample data until the Apps Script backend is updated and redeployed.",
      },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const payload = {
    name: String(body.name ?? "").trim(),
    phone: String(body.phone ?? "").trim(),
    email: String(body.email ?? "").trim(),
    age: String(body.age ?? "").trim(),
    gender: String(body.gender ?? "").trim(),
    paymentMethod: String(body.paymentMethod ?? "").trim(),
    doctor: String(body.doctor ?? "").trim(),
    date: String(body.date ?? "").trim(),
    time: String(body.time ?? "").trim(),
    message: String(body.message ?? "").trim(),
  };

  if (!payload.name) {
    return NextResponse.json(
      { success: false, message: "Please enter your full name." },
      { status: 400 }
    );
  }
  if (payload.phone.replace(/\D/g, "").length < 10) {
    return NextResponse.json(
      { success: false, message: "Please enter a valid phone number." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return NextResponse.json(
      { success: false, message: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (!payload.doctor) {
    return NextResponse.json(
      { success: false, message: "Please choose a doctor." },
      { status: 400 }
    );
  }
  if (!(PAYMENT_METHODS as readonly string[]).includes(payload.paymentMethod)) {
    return NextResponse.json(
      { success: false, message: "Please choose a payment method." },
      { status: 400 }
    );
  }
  if (!payload.date) {
    return NextResponse.json(
      { success: false, message: "Please choose an appointment date." },
      { status: 400 }
    );
  }
  if (payload.date < todayISO()) {
    return NextResponse.json(
      { success: false, message: "Please choose today or a future date." },
      { status: 400 }
    );
  }
  if (!payload.time) {
    return NextResponse.json(
      { success: false, message: "Please choose an appointment time." },
      { status: 400 }
    );
  }

  const scriptUrl = getScriptUrl();
  if (!scriptUrl || !/^https:\/\/script\.google\.com\//.test(scriptUrl)) {
    return NextResponse.json(
      {
        success: false,
        message:
          "The booking service is not configured. Add APPS_SCRIPT_URL in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
    });

    const text = await response.text();
    let result: {
      success?: boolean;
      message?: string;
      appointmentId?: string;
    } | null = null;

    try {
      result = JSON.parse(text) as {
        success?: boolean;
        message?: string;
        appointmentId?: string;
      };
    } catch {
      result = null;
    }

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The booking service could not be reached. Please try again or call the clinic.",
        },
        { status: 502 }
      );
    }

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result.message || "Unable to book the appointment.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      appointmentId: result.appointmentId || "Pending confirmation",
      message: result.message || "Appointment saved successfully",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message:
          "Could not reach the booking service. Check your connection and try again.",
      },
      { status: 502 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  let body: { appointmentId?: unknown; status?: unknown };
  try {
    body = (await request.json()) as {
      appointmentId?: unknown;
      status?: unknown;
    };
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const appointmentId = String(body.appointmentId ?? "").trim();
  const status = titleCaseStatus(body.status);

  if (!appointmentId) {
    return NextResponse.json(
      { success: false, message: "Missing appointmentId." },
      { status: 400 }
    );
  }

  const scriptUrl = getScriptUrl();
  if (!scriptUrl) {
    return NextResponse.json(
      { success: false, message: "The booking service is not configured." },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "updateAppointmentStatus",
        appointmentId,
        status,
      }),
      redirect: "follow",
    });

    const text = await response.text();
    const data = JSON.parse(text) as { success?: boolean; message?: string };
    if (!data?.success) {
      return NextResponse.json(
        {
          success: false,
          message: data?.message || "Could not update status.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      appointmentId,
      status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Could not update status. Please try again.",
      },
      { status: 502 }
    );
  }
}
