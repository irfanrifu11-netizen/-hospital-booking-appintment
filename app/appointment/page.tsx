import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AppointmentForm } from "@/components/AppointmentForm";
import { Icon } from "@/components/Icons";
import { CLINIC_INFO } from "@/lib/doctors";

export const metadata: Metadata = {
  title: "Book an Appointment | Baby Memorial Hospital",
  description:
    "Book a doctor appointment at Baby Memorial Hospital. Choose your doctor, date and time, and our clinic team will confirm your visit shortly.",
};

export default async function AppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{
    doctor?: string | string[];
    date?: string | string[];
    department?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const doctor = Array.isArray(params.doctor)
    ? params.doctor[0]
    : params.doctor;
  const date = Array.isArray(params.date) ? params.date[0] : params.date;
  const department = Array.isArray(params.department)
    ? params.department[0]
    : params.department;

  return (
    <div className="appointment-page">
      <SiteHeader />

      <main id="appointment-top">
        <section className="page-hero page-hero-center">
          <div className="container">
            <span className="eyebrow">
              <Icon name="calendar" /> Online booking
            </span>
            <h1>Book your appointment</h1>
            <p>
              Choose your doctor and a time that works for you. We will save
              your request and confirm it shortly.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container booking-layout">
            <AppointmentForm
              initialDoctor={doctor}
              initialDate={date}
              initialDepartment={department}
            />

            <aside className="side-panel">
              <div className="info-card">
                <h3>Clinic information</h3>
                <div className="info-row">
                  <Icon name="pin" />
                  <div>
                    <strong>Address</strong>
                    {CLINIC_INFO.address}
                  </div>
                </div>
                <div className="info-row">
                  <Icon name="clock" />
                  <div>
                    <strong>Opening hours</strong>
                    {CLINIC_INFO.hours}
                  </div>
                </div>
                <div className="info-row">
                  <Icon name="phone" />
                  <div>
                    <strong>Phone</strong>
                    <a href={`tel:${CLINIC_INFO.phoneHref}`}>
                      {CLINIC_INFO.phone}
                    </a>
                  </div>
                </div>
                <div className="info-row">
                  <Icon name="mail" />
                  <div>
                    <strong>Email</strong>
                    <a href={`mailto:${CLINIC_INFO.email}`}>
                      {CLINIC_INFO.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="call-card">
                <h3>Need help booking?</h3>
                <p>
                  Our front desk can find the earliest available slot for you.
                </p>
                <a href={`tel:${CLINIC_INFO.phoneHref}`}>
                  <Icon name="phone" /> {CLINIC_INFO.phone}
                </a>
              </div>

              <div className="info-card">
                <h3>Before you visit</h3>
                <div className="info-row">
                  <Icon name="check" />
                  <div>Bring a photo ID and any previous reports.</div>
                </div>
                <div className="info-row">
                  <Icon name="check" />
                  <div>Arrive 10 minutes early for check-in.</div>
                </div>
                <div className="info-row">
                  <Icon name="check" />
                  <div>Call us if you need to reschedule.</div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
