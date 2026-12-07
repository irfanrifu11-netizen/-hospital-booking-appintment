"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icons";
import { APPOINTMENT_DOCTOR_OPTIONS, DEPARTMENTS } from "@/lib/doctors";
import { todayISO } from "@/lib/appointments";

export function QuickBookForm() {
  const router = useRouter();
  const [department, setDepartment] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    setMinDate(todayISO());
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.reportValidity && !form.reportValidity()) return;

    const params = new URLSearchParams();
    if (department) params.set("department", department);
    if (doctor) params.set("doctor", doctor);
    if (date) params.set("date", date);

    const qs = params.toString();
    router.push(
      qs
        ? `/appointment?${qs}#appointment-top`
        : "/appointment#appointment-top"
    );
  }

  return (
    <form className="booking-card" onSubmit={handleSubmit}>
      <div className="booking-intro">
        <span className="booking-icon">
          <Icon name="calendar" />
        </span>
        <div>
          <strong>Book your visit</strong>
          <span>Find a slot that fits your day.</span>
        </div>
      </div>

      <label className="booking-field">
        <span>Department</span>
        <select
          name="department"
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          required
        >
          <option value="">Select department</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </label>

      <label className="booking-field">
        <span>Doctor</span>
        <select name="doctor" value={doctor} onChange={(event) => setDoctor(event.target.value)}>
          <option value="">Any available doctor</option>
          {APPOINTMENT_DOCTOR_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>

      <label className="booking-field">
        <span>Preferred date</span>
        <input
          type="date"
          name="date"
          min={minDate}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </label>

      <button className="btn btn-primary booking-submit" type="submit">
        Find Available Slots <Icon name="arrow" />
      </button>
    </form>
  );
}
