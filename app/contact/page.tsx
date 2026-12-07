import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icons";
import { CLINIC_INFO } from "@/lib/doctors";

export const metadata: Metadata = {
  title: "Contact & Hours | Baby Memorial Hospital",
  description:
    "Contact Baby Memorial Hospital. Find our address, phone number, email, opening hours and emergency contact details.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow">
              <Icon name="phone" /> We are here to help
            </span>
            <h1>Contact Baby Memorial Hospital</h1>
            <p>
              Questions about a booking, a report or your visit? Reach our front
              desk and we will be glad to assist.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container contact-layout">
            <div className="contact-cards reveal">
              <div className="contact-card">
                <span className="icon-badge">
                  <Icon name="phone" />
                </span>
                <div>
                  <h3>Call us</h3>
                  <p>
                    <a href={`tel:${CLINIC_INFO.phoneHref}`}>
                      {CLINIC_INFO.phone}
                    </a>
                  </p>
                  <p>{CLINIC_INFO.hours}</p>
                </div>
              </div>
              <div className="contact-card">
                <span className="icon-badge">
                  <Icon name="mail" />
                </span>
                <div>
                  <h3>Email us</h3>
                  <p>
                    <a href={`mailto:${CLINIC_INFO.email}`}>
                      {CLINIC_INFO.email}
                    </a>
                  </p>
                  <p>We reply within one business day.</p>
                </div>
              </div>
              <div className="contact-card">
                <span className="icon-badge">
                  <Icon name="pin" />
                </span>
                <div>
                  <h3>Visit us</h3>
                  <p>{CLINIC_INFO.addressLine1}</p>
                  <p>{CLINIC_INFO.addressLine2}</p>
                </div>
              </div>
              <div className="contact-card">
                <span className="icon-badge">
                  <Icon name="clock" />
                </span>
                <div>
                  <h3>Opening hours</h3>
                  <ul className="hours-list">
                    <li>
                      <span>Monday - Friday</span>
                      <strong>9:00 AM - 7:00 PM</strong>
                    </li>
                    <li>
                      <span>Saturday</span>
                      <strong>9:00 AM - 5:00 PM</strong>
                    </li>
                    <li>
                      <span>Sunday</span>
                      <strong>Emergency only</strong>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="panel reveal">
              <h2 style={{ fontSize: "24px" }}>Send us a message</h2>
              <p
                style={{
                  marginTop: "8px",
                  color: "var(--muted)",
                  fontSize: "14px",
                }}
              >
                For non-urgent questions, leave a note and our team will get
                back to you.
              </p>

              <ContactForm />

              <div
                style={{
                  marginTop: "22px",
                  padding: "18px",
                  borderRadius: "14px",
                  background: "var(--accent-soft)",
                }}
              >
                <p
                  style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#b34a3c",
                  }}
                >
                  Medical emergency?
                </p>
                <p
                  style={{
                    marginTop: "4px",
                    fontSize: "13px",
                    color: "#b34a3c",
                  }}
                >
                  Please call{" "}
                  <a
                    href={`tel:${CLINIC_INFO.emergencyHref}`}
                    style={{ fontWeight: 700, textDecoration: "underline" }}
                  >
                    {CLINIC_INFO.emergency}
                  </a>{" "}
                  immediately instead of using this form.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="section-tight">
          <div className="container">
            <div className="cta-band reveal">
              <div>
                <h2>Ready to book?</h2>
                <p>
                  Skip the phone queue and reserve your appointment online in
                  minutes.
                </p>
              </div>
              <Link className="btn" href="/appointment">
                Book an appointment <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
