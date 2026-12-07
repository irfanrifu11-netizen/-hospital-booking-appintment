import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/server/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff Dashboard | Baby Memorial Hospital",
  description:
    "Baby Memorial Hospital staff dashboard for managing appointments.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboard initialAuthenticated={authenticated} />;
}
