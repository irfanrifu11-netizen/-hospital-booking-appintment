import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifyAdminPassword,
} from "@/lib/server/config";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: unknown };
    const password = String(body?.password ?? "");

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Incorrect password. Please try again.",
        },
        { status: 401 }
      );
    }

    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      new URL(request.url).protocol === "https:";

    const token = createSessionToken();
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid login request." },
      { status: 400 }
    );
  }
}
