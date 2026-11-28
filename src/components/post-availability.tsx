"use client";
import { useEffect, useState } from "react";
import type { Availability } from "@/lib/availability";
export default function PostAvailability({
  initial = [],
}: {
  initial?: Availability[];
}) {
  const [slots, setSlots] = useState(initial);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [zone, setZone] = useState("");
  const [error, setError] = useState("");
  useEffect(
    () => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone),
    [],
  );
  function add() {
    const a = new Date(start),
      b = new Date(end);
    if (
      !zone ||
      !Number.isFinite(a.getTime()) ||
      !Number.isFinite(b.getTime()) ||
      a.getTime() <= Date.now() ||
      b <= a ||
      b.getTime() - a.getTime() > 86400000
    ) {
      setError(
        "Choose a future start and a later end, no more than 24 hours apart.",
      );
      return;
    }
    if (slots.some((s) => a < new Date(s.end) && b > new Date(s.start))) {
      setError("This window overlaps another availability.");
      return;
    }
    setSlots(
      [...slots, { start: a.toISOString(), end: b.toISOString(), zone }].sort(
        (a, b) => a.start.localeCompare(b.start),
      ),
    );
    setStart("");
    setEnd("");
    setError("");
  }
  return (
    <fieldset className="availability-picker">
      <legend>Available times (optional)</legend>
      <p className="hint">
        Select dates and times using the calendar controls, then add each
        window. Time zone: <strong>{zone || "detecting…"}</strong>. Up to 12
        windows.
      </p>
      <input
        type="hidden"
        name="availability_slots"
        value={JSON.stringify(slots)}
      />
      {slots.map((s, i) => (
        <div className="availability-item" key={s.start}>
          <span>
            {new Date(s.start).toLocaleString("en-GB", {
              timeZone: s.zone,
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            –{" "}
            {new Date(s.end).toLocaleString("en-GB", {
              timeZone: s.zone,
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            ({s.zone})
          </span>
          <button
            type="button"
            className="secondary"
            aria-label={"Remove availability " + (i + 1)}
            onClick={() => setSlots(slots.filter((_, index) => index !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      {slots.length < 12 && (
        <>
          <div className="form-row">
            <label>
              Available from
              <input
                type="datetime-local"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label>
              Available until
              <input
                type="datetime-local"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
          </div>
          <button type="button" className="secondary" onClick={add}>
            Add this availability
          </button>
        </>
      )}
      {(start || end) && (
        <p className="hint">
          Click “Add this availability” to include this window before
          publishing.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </fieldset>
  );
}
