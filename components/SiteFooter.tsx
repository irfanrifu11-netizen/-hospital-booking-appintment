import Link from "next/link";
import { Icon } from "@/components/Icons";
import { CLINIC_INFO } from "@/lib/doctors";

interface SiteFooterProps {
  variant?: "home" | "default";
}

export function SiteFooter({ variant = "default" }: SiteFooterProps) {
  const isHome = variant === "home";
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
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
            <p>
              Compassionate, modern healthcare for you and your family. Book
              trusted doctors online, any day of the week.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/doctors">Doctors</Link>
              </li>
              <li>
                <Link href={isHome ? "#services" : "/#services"}>Services</Link>
              </li>
              {isHome ? (
                <li>
                  <Link href="#about">About</Link>
                </li>
              ) : null}
              <li>
                <Link href="/contact">Contact</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Care</h4>
            <ul>
              <li>
                <Link href="/appointment">Book appointment</Link>
              </li>
              <li>
                <Link href="/doctors">Find a specialist</Link>
              </li>
              <li>
                <Link href="/contact">Opening hours</Link>
              </li>
              <li>
                <Link href="/contact">Emergency contact</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Get in touch</h4>
            <ul className="footer-contact">
              <li>
                <Icon name="pin" />
                <span>{CLINIC_INFO.address}</span>
              </li>
              <li>
                <Icon name="phone" />
                <a href={`tel:${CLINIC_INFO.phoneHref}`}>{CLINIC_INFO.phone}</a>
              </li>
              <li>
                <Icon name="mail" />
                <a href={`mailto:${CLINIC_INFO.email}`}>{CLINIC_INFO.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            &copy;{" "}
            <span data-year suppressHydrationWarning>
              {currentYear}
            </span>{" "}
            {CLINIC_INFO.name}. All rights reserved.{" "}
            <Link className="footer-admin-link" href="/admin">
              Staff login
            </Link>
          </span>
          <span className="footer-emergency">
            <Icon name="phone" /> Emergency: {CLINIC_INFO.emergency}
          </span>
        </div>
      </div>
    </footer>
  );
}
