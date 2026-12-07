"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { AdminLoginModal } from "@/components/AdminLoginModal";
import { DOCTORS } from "@/lib/doctors";

interface SiteHeaderProps {
  variant?: "home" | "default";
}

export function SiteHeader({ variant = "default" }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = variant === "home";

  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const searchMatches = normalizedSearchQuery
    ? DOCTORS.filter((doctor) =>
        [doctor.name, doctor.role, doctor.department]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearchQuery)
      ).slice(0, 5)
    : [];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("nav-open", navOpen);
    return () => {
      document.body.classList.remove("nav-open");
    };
  }, [navOpen]);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSearchOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    router.push(
      trimmed ? `/doctors?q=${encodeURIComponent(trimmed)}` : "/doctors"
    );
  }

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        {isHome ? <div className="utility-bar"><div className="container utility-inner"><span><Icon name="pin" /> Indiranagar, Bengaluru</span><span><Icon name="clock" /> Mon–Sat, 9:00 AM–7:00 PM</span><a href="tel:+919876500000" className="utility-emergency"><Icon name="phone" /> Emergency 24/7 <strong>+91 98765 00000</strong></a><div className="utility-social" aria-label="Social media"><a href="https://instagram.com" aria-label="Instagram">ig</a><a href="https://facebook.com" aria-label="Facebook">f</a><a href="https://linkedin.com" aria-label="LinkedIn">in</a></div></div></div> : null}
        <div className="container header-inner">
          <Link
            className="brand"
            href="/"
            aria-label="Baby Memorial Hospital home"
          >
            <span className="brand-mark">
              <Icon name="plus" />
            </span>
            <span className="brand-text">
              <span className="brand-name">
                Baby <span>Memorial</span>
              </span>
              <span className="brand-sub">Hospital</span>
            </span>
          </Link>

          <nav
            className={`nav${navOpen ? " is-open" : ""}`}
            id="primary-nav"
            aria-label="Primary"
          >
            {isHome ? (
              <Link className="btn btn-primary nav-cta" href="/appointment#appointment-top">Book Appointment</Link>
            ) : pathname === "/appointment" ? (
              <Link
                className="nav-link"
                href="/"
                onClick={() => setNavOpen(false)}
              >
                Home
              </Link>
            ) : (
              <Link
                className="btn btn-primary nav-cta"
                href="/appointment#appointment-top"
                onClick={() => setNavOpen(false)}
              >
                Book Appointment
              </Link>
            )}
          </nav>

          {isHome ? (
            <div className="header-tools">
              <button
                className="icon-btn"
                id="search-toggle"
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                aria-controls="search-bar"
                onClick={() => setSearchOpen((prev) => !prev)}
              >
                <Icon name="search" />
              </button>
              <button
                className="icon-btn"
                id="admin-login-toggle"
                type="button"
                aria-label="Profile"
                aria-haspopup="dialog"
                aria-controls="admin-login-modal"
                onClick={() => {
                  setNavOpen(false);
                  setAdminModalOpen(true);
                }}
              >
                <Icon name="user" />
              </button>
              <button
                className="nav-toggle"
                id="nav-toggle"
                type="button"
                aria-label={navOpen ? "Close menu" : "Open menu"}
                aria-expanded={navOpen}
                aria-controls="primary-nav"
                onClick={() => setNavOpen((prev) => !prev)}
              >
                <Icon name="menu" />
              </button>
            </div>
          ) : (
            <button
              className="nav-toggle"
              id="nav-toggle"
              type="button"
              aria-label={navOpen ? "Close menu" : "Open menu"}
              aria-expanded={navOpen}
              aria-controls="primary-nav"
              onClick={() => setNavOpen((prev) => !prev)}
            >
              <Icon name="menu" />
            </button>
          )}
        </div>

        {isHome ? (
          <div className="search-bar" id="search-bar" hidden={!searchOpen}>
            <div className="container">
              <form
                className="site-search"
                id="site-search"
                onSubmit={handleSearchSubmit}
                role="search"
              >
                <Icon name="search" />
                <input
                  ref={searchInputRef}
                  type="search"
                  name="q"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search doctors, specialties or departments..."
                  aria-label="Search doctors, specialties or departments"
                  aria-controls="doctor-search-results"
                  aria-expanded={Boolean(normalizedSearchQuery)}
                  autoComplete="off"
                />
                <button className="btn btn-primary" type="submit">
                  Search
                </button>
                <button
                  className="search-close"
                  id="search-close"
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                >
                  <Icon name="close" />
                </button>
                {normalizedSearchQuery ? (
                  <div
                    className="search-results"
                    id="doctor-search-results"
                    aria-label="Doctor search suggestions"
                    role="list"
                  >
                    {searchMatches.length ? (
                      searchMatches.map((doctor) => (
                        <Link
                          className="search-result"
                          href={`/doctors?q=${encodeURIComponent(doctor.name)}`}
                          key={doctor.id}
                          role="listitem"
                          onClick={() => setSearchOpen(false)}
                        >
                          <span>{doctor.name}</span>
                          <span className="search-result-detail">
                            {doctor.department}
                          </span>
                        </Link>
                      ))
                    ) : (
                      <p className="search-no-results">
                        No doctors or departments found.
                      </p>
                    )}
                    <Link
                      className="search-result-all"
                      href={`/doctors?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => setSearchOpen(false)}
                    >
                      See all results for “{searchQuery.trim()}”
                    </Link>
                  </div>
                ) : null}
              </form>
            </div>
          </div>
        ) : null}
      </header>

      {isHome ? (
        <AdminLoginModal
          open={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
        />
      ) : null}
    </>
  );
}
