"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import type { Doctor } from "@/lib/doctors";

interface DoctorCarouselProps {
  doctors: Doctor[];
}

export function DoctorCarousel({ doctors }: DoctorCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateControls();
    window.addEventListener("resize", updateControls);
    return () => window.removeEventListener("resize", updateControls);
  }, [updateControls]);

  function step(direction: number) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".doctor-card");
    const amount = (card ? card.getBoundingClientRect().width : 300) + 24;
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  }

  return (
    <>
      <div className="section-head-row">
        <div className="section-head left">
          <span className="eyebrow">Specialist doctors</span>
          <h2>Meet the people behind your care</h2>
          <p>
            Verified, experienced and committed to listening first. Choose a
            specialist and book in a few taps.
          </p>
        </div>
        <div className="carousel-controls">
          <button
            className="carousel-btn"
            type="button"
            disabled={!canPrev}
            onClick={() => step(-1)}
            aria-label="Previous doctors"
          >
            <Icon name="chevron-left" />
          </button>
          <button
            className="carousel-btn"
            type="button"
            disabled={!canNext}
            onClick={() => step(1)}
            aria-label="Next doctors"
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="doctor-carousel"
        id="doctor-carousel"
        tabIndex={0}
        aria-label="Specialist doctors carousel"
        onScroll={updateControls}
      >
        {doctors.map((doctor) => (
          <article key={doctor.id} className="doctor-card reveal">
            <div className="doctor-photo">
              <img src={doctor.image} alt={doctor.name} loading="lazy" />
              <span className="doctor-tag">{doctor.department}</span>
            </div>
            <div className="doctor-info">
              <div className="doctor-head">
                <h3>{doctor.name}</h3>
                <span className="doctor-rating">
                  <Icon name="star" /> {doctor.rating}
                </span>
              </div>
              <p className="doctor-role">{doctor.role}</p>
              <div className="doctor-meta">
                <span>{doctor.experience}</span>
                <span>{doctor.fee} / visit</span>
              </div>
              <Link
                className="btn btn-primary btn-block"
                href={`/appointment?doctor=${encodeURIComponent(doctor.selectValue)}`}
              >
                Book Now
              </Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
