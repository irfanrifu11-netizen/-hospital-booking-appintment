import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/server/config";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}
