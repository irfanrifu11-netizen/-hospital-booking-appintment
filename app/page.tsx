import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { QuickBookForm } from "@/components/QuickBookForm";
import { DoctorCarousel } from "@/components/DoctorCarousel";
import { Icon } from "@/components/Icons";
import { DOCTORS } from "@/lib/doctors";

export const metadata: Metadata = {
  title: "Baby Memorial Hospital | Compassionate Care, Every Day",
  description:
    "Meet experienced specialists and book your visit at Baby Memorial Hospital. Personal, patient-first healthcare for every stage of life.",
};

export const viewport: Viewport = { themeColor: "#0B2545" };

const departments = [
  { name: "Cardiology", icon: "heart-pulse" as const, copy: "Expert heart care, from prevention to recovery." },
  { name: "Neurology", icon: "brain" as const, copy: "Advanced care for brain and nervous system health." },
  { name: "Maternity & Child Care", icon: "baby" as const, copy: "Thoughtful support for every family milestone." },
  { name: "Pulmonology", icon: "activity" as const, copy: "Breathe easier with personalized respiratory care." },
  { name: "Oncology", icon: "shield" as const, copy: "A supportive team through every step of treatment." },
  { name: "General Medicine", icon: "stethoscope" as const, copy: "Your first stop for lifelong health and wellness." },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <SiteHeader variant="home" />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-shape hero-shape-1" aria-hidden="true" />
          <div className="hero-shape hero-shape-2" aria-hidden="true" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <span className="eyebrow"><span className="eyebrow-dot" /> COMPASSION <i>•</i> CARE <i>•</i> BETTER TOMORROW</span>
              <h1 id="hero-title">Your Health,<br /><span className="hl">Our Priority.</span></h1>
              <p>Personal, patient-first healthcare for every stage of life. Meet experienced specialists, choose a time that fits your day, and confirm your visit in minutes.</p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href="/appointment#appointment-top">Book an Appointment <Icon name="arrow" /></Link>
                <Link className="btn btn-ghost" href="#services">Explore Services</Link>
              </div>
              <div className="hero-trust">
                <div className="trust-avatars" aria-hidden="true"><img src="/assets/doctor-aisha.jpg" alt="" /><img src="/assets/doctor-sarah.jpg" alt="" /><img src="/assets/doctor-priya.jpg" alt="" /></div>
                <div><strong>Trusted by 50,000+ patients</strong><span className="trust-rating"><span>★★★★★</span> 4.8/5 patient rating</span></div>
                <div className="trust-award"><Icon name="shield" /><span>Award-winning<br />hospital care</span></div>
              </div>
            </div>
            <div className="hero-media">
              <div className="hero-image-wrap"><img src="https://plus.unsplash.com/premium_photo-1681843126728-04eab730febe?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D" alt="A doctor gently caring for a young patient" fetchPriority="high" /></div>
              <div className="hero-orbit" aria-hidden="true" />
              <div className="hero-stat stat-doctors"><span className="hero-stat-icon"><Icon name="users" /></span><div><strong>50K+</strong><span>Happy patients</span></div></div>
              <div className="hero-stat stat-rating"><span className="hero-stat-icon"><Icon name="heart-pulse" /></span><div><strong>98%</strong><span>Care satisfaction</span></div></div>
              <div className="hero-image-caption"><span className="caption-pulse" /> Care that feels personal</div>
            </div>
          </div>
        </section>

        <section className="booking-strip" aria-label="Quick appointment booking"><div className="container"><QuickBookForm /></div></section>

        <section className="section services-section" id="services">
          <div className="container">
            <div className="section-head center"><span className="eyebrow">Care for every need</span><h2>Our Departments</h2><p>Comprehensive care across all major specialties, delivered by teams who put you first.</p></div>
            <div className="department-grid">
              {departments.map((department, index) => <Link key={department.name} className={`department-card department-${index + 1}`} href={`/appointment?department=${encodeURIComponent(department.name === "Maternity & Child Care" ? "Pediatrics" : department.name)}#appointment-top`}><span className="department-icon"><Icon name={department.icon} /></span><span className="department-index">0{index + 1}</span><h3>{department.name}</h3><p>{department.copy}</p><span className="department-link">Explore department <Icon name="arrow" /></span></Link>)}
            </div>
          </div>
        </section>

        <section className="section doctors-section" id="doctors"><div className="container"><DoctorCarousel doctors={DOCTORS} /></div></section>

        <section className="why-section" id="about"><div className="container why-layout">
          <div className="why-copy"><span className="eyebrow eyebrow-light">THE BMH DIFFERENCE</span><h2>Medicine with a human touch.</h2><p>Feeling better starts with feeling heard. We bring thoughtful people, trusted expertise and modern care together around you.</p><Link className="btn btn-light" href="/contact">Get to know us <Icon name="arrow" /></Link><div className="why-quote"><span>“</span><p>Care is more than treatment. It’s how we make you feel along the way.</p></div></div>
          <div className="why-grid">
            <article className="why-card"><span><Icon name="users" /></span><h3>Experienced specialists</h3><p>Skilled clinicians with the time to listen and explain.</p></article>
            <article className="why-card"><span><Icon name="cpu" /></span><h3>Advanced technology</h3><p>Modern diagnostics that help guide confident decisions.</p></article>
            <article className="why-card"><span><Icon name="heart" /></span><h3>Patient-centered care</h3><p>Care plans shaped around your life, needs and goals.</p></article>
            <article className="why-card"><span><Icon name="phone" /></span><h3>24/7 emergency care</h3><p>Our emergency team is here whenever you need us.</p></article>
          </div>
        </div></section>

        <section className="stats-section"><div className="container stats-grid"><div className="stats-intro"><span className="eyebrow">A community in our care</span><h2>Here for you.<br />Every step.</h2></div><div className="stat-item"><strong>50<span>K+</span></strong><p>Happy patients</p></div><div className="stat-item"><strong>100<span>+</span></strong><p>Expert doctors</p></div><div className="stat-item"><strong>25<span>+</span></strong><p>Medical specialties</p></div><div className="stat-item"><strong>98<span>%</span></strong><p>Patient satisfaction</p></div></div></section>

        <section className="section testimonial-section"><div className="container"><div className="section-head-row"><div className="section-head left"><span className="eyebrow">Kind words, real care</span><h2>Stories that stay with us.</h2><p>Every visit is a chance to make a difference. Here are a few words from our patients.</p></div><div className="testimonial-score"><strong>4.8</strong><span>★★★★★</span><small>Patient experience rating</small></div></div><div className="testimonial-grid">
          <article className="testimonial-card"><div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“From the first call to the follow-up, everyone made us feel at ease. The doctor took time to answer every question.”</blockquote><div className="patient"><img src="/assets/doctor-priya.jpg" alt="" /><div><strong>Ananya R.</strong><span>Family medicine patient</span></div><span className="patient-quote-mark">“</span></div></article>
          <article className="testimonial-card testimonial-featured"><div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“The care my daughter received was both expert and incredibly kind. We felt supported at every step.”</blockquote><div className="patient"><img src="/assets/doctor-aisha.jpg" alt="" /><div><strong>Meera K.</strong><span>Pediatrics patient</span></div><span className="patient-quote-mark">“</span></div></article>
          <article className="testimonial-card"><div className="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div><blockquote>“Booking was simple, the team was wonderful, and I never felt rushed. I’m grateful to have found this hospital.”</blockquote><div className="patient"><img src="/assets/doctor-sarah.jpg" alt="" /><div><strong>Rahul S.</strong><span>Cardiology patient</span></div><span className="patient-quote-mark">“</span></div></article>
        </div></div></section>

        <section className="section-tight"><div className="container"><div className="cta-band reveal"><div><span className="eyebrow eyebrow-light">YOUR NEXT STEP</span><h2>Let’s make your health a priority.</h2><p>Our team is ready to help you find the right care.</p></div><Link className="btn" href="/appointment#appointment-top">Book your visit <Icon name="arrow" /></Link></div></div></section>
      </main>
      <SiteFooter variant="home" />
    </div>
  );
}
