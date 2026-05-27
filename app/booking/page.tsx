"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { airportName, formatDateTimeForAirport } from "@/lib/airline";
import type { Invoice, Schedule } from "@/lib/types";

export default function BookingPage() {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [passengerName, setPassengerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    async function loadSchedule() {
      const scheduleId = new URLSearchParams(window.location.search).get(
        "scheduleId"
      );

      if (!scheduleId) {
        setMessage("Please choose a flight from the search page first.");
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/schedules/${scheduleId}`);
      const data = await response.json();

      if (data.success) {
        setSchedule(data.schedule);
      } else {
        setMessage(data.error || "Failed to load flight.");
      }

      setLoading(false);
    }

    loadSchedule();
  }, []);

  async function handleBooking() {
    if (!schedule) {
      return;
    }

    setMessage("");
    setInvoice(null);

    if (!passengerName || !email) {
      setMessage("Please enter passenger name and email.");
      return;
    }

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        scheduleId: schedule._id,
        passengerName,
        email,
        phone,
      }),
    });

    const data = await response.json();

    if (data.success) {
      setInvoice(data.invoice);
      setPassengerName("");
      setEmail("");
      setPhone("");
      setMessage("Booking confirmed.");
    } else {
      setMessage(data.error || "Booking failed.");
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <section className="rounded-lg bg-white p-6 shadow">
        <h1 className="text-3xl font-bold">Booking</h1>

        {loading && <p className="mt-4 text-slate-600">Loading flight...</p>}
        {message && <p className="mt-4 text-blue-700">{message}</p>}

        {!loading && !schedule && (
          <Link
            href="/search"
            className="mt-6 inline-block rounded-md bg-slate-950 px-5 py-2 font-semibold text-white"
          >
            Go to Search Flights
          </Link>
        )}

        {schedule && (
          <>
            <div className="mt-6 rounded-lg border border-slate-200 p-5">
              <h2 className="text-xl font-bold">
                {schedule.flightNumber}: {airportName(schedule.origin)} {"->"}{" "}
                {airportName(schedule.destination)}
              </h2>
              <p className="mt-2 text-slate-600">Aircraft: {schedule.aircraft}</p>
              <p className="mt-1 text-slate-600">
                Departure:{" "}
                {formatDateTimeForAirport(schedule.departureTime, schedule.origin)}
              </p>
              <p className="mt-1 text-slate-600">
                Arrival:{" "}
                {formatDateTimeForAirport(
                  schedule.arrivalTime,
                  schedule.destination
                )}
              </p>
              <p className="mt-1 text-slate-600">
                Seats available: {schedule.capacity - schedule.bookings.length}
              </p>
              <p className="mt-3 text-2xl font-bold">${schedule.price}</p>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <input
                className="rounded-md border border-slate-300 p-2"
                placeholder="Passenger name"
                value={passengerName}
                onChange={(event) => setPassengerName(event.target.value)}
              />
              <input
                className="rounded-md border border-slate-300 p-2"
                placeholder="Email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <input
                className="rounded-md border border-slate-300 p-2"
                placeholder="Phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>

            <button
              onClick={handleBooking}
              className="mt-5 rounded-md bg-amber-400 px-5 py-2 font-semibold text-slate-950 hover:bg-amber-300"
            >
              Confirm Booking
            </button>
          </>
        )}
      </section>

      {invoice && (
        <section className="mt-6 rounded-lg border-2 border-green-500 bg-green-50 p-6 shadow">
          <h2 className="text-2xl font-bold text-green-900">Booking Invoice</h2>
          <div className="mt-4 grid gap-2 md:grid-cols-2">
            <p>
              <strong>Booking Reference:</strong> {invoice.bookingRef}
            </p>
            <p>
              <strong>Passenger:</strong> {invoice.passengerName}
            </p>
            <p>
              <strong>Email:</strong> {invoice.email}
            </p>
            <p>
              <strong>Phone:</strong> {invoice.phone || "N/A"}
            </p>
            <p>
              <strong>Flight:</strong> {invoice.flightNumber}
            </p>
            <p>
              <strong>Price:</strong> ${invoice.price}
            </p>
            <p>
              <strong>Departure:</strong>{" "}
              {formatDateTimeForAirport(invoice.departureTime, invoice.origin)}
            </p>
            <p>
              <strong>Arrival:</strong>{" "}
              {formatDateTimeForAirport(invoice.arrivalTime, invoice.destination)}
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
