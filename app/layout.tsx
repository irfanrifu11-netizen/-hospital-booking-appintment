import type { Metadata, Viewport } from "next";
import { RevealObserver } from "@/components/RevealObserver";
import "@/app/styles/globals.css";
import "@/app/styles/home.css";
import "@/app/styles/admin.css";

export const metadata: Metadata = {
  title: "Baby Memorial Hospital | Premium Healthcare & Online Appointments",
  description:
    "Baby Memorial Hospital connects you with experienced doctors across cardiology, neurology, ENT, ophthalmology, gastroenterology, pediatrics, gynecology and general medicine. Book your appointment online in minutes.",
  icons: {
    icon: [
      { url: "/assets/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/assets/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b7774",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <RevealObserver />
        {children}
      </body>
    </html>
  );
}
