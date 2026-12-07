import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Icon } from "@/components/Icons";
import { DOCTORS } from "@/lib/doctors";

export const metadata: Metadata = {
  title: "Our Doctors | Baby Memorial Hospital",
  description:
    "Meet the experienced Baby Memorial Hospital doctors across cardiology, general medicine, pediatrics, dermatology, gynecology, orthopedics, neurology, ENT, ophthalmology and gastroenterology.",
};

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = String(rawQuery ?? "").trim();
  const needle = query.toLowerCase();

  const filteredDoctors = needle
    ? DOCTORS.filter((doc) => {
        const haystack = [
          doc.name,
          doc.role,
          doc.department,
          doc.experience,
          doc.fee,
          doc.rating,
          String(doc.reviews),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      })
    : DOCTORS;

  const summaryText = query
    ? filteredDoctors.length
      ? `${filteredDoctors.length} doctor${
          filteredDoctors.length === 1 ? "" : "s"
        } found for "${query}".`
      : `No doctors found for "${query}". Try a different name or specialty.`
    : "Experienced specialists across every major department. Choose a doctor, review their availability and book your appointment online.";

  return (
    <>
      <SiteHeader />

      <main>
        <section className="page-hero">
          <div className="container">
            <span className="eyebrow">
              <Icon name="stethoscope" /> Our medical team
            </span>
            <h1>Find the right doctor for you</h1>
            <p>{summaryText}</p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="grid grid-3">
              {filteredDoctors.map((doctor) => (
                <article key={doctor.id} className="doctor-card reveal">
                  <div className="doctor-top">
                    <img
                      className="doctor-avatar"
                      src={doctor.image}
                      alt={doctor.name}
                      loading="lazy"
                    />
                    <div>
                      <h3>{doctor.name}</h3>
                      <p className="doctor-spec">{doctor.role}</p>
                    </div>
                  </div>
                  <div className="doctor-meta">
                    <span>
                      <Icon name="clock" /> {doctor.experience}
                    </span>
                    <span>
                      <Icon name="star" /> {doctor.rating} ({doctor.reviews})
                    </span>
                  </div>
                  <div className="doctor-foot">
                    <div className="doctor-fee">
                      <strong>{doctor.fee}</strong>per visit
                    </div>
                    <Link
                      className="btn btn-soft btn-sm"
                      href={`/appointment?doctor=${encodeURIComponent(
                        doctor.selectValue
                      )}`}
                    >
                      Book
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-tight">
          <div className="container">
            <div className="cta-band reveal">
              <div>
                <h2>Not sure who to see?</h2>
                <p>
                  Book a general consultation and our doctors will guide you to
                  the right specialist.
                </p>
              </div>
              <Link
                className="btn"
                href="/appointment?doctor=Dr.%20Arjun%20Mehta%20-%20General%20Physician"
              >
                Book a physician <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
