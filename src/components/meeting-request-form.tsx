"use client";
import type { Availability } from "@/lib/availability";
import { useState, useEffect } from "react";
import { requestMeeting } from "@/app/mentorship/requests";
import Submit from "./submit";
export default function MeetingRequestForm({
  post,
  availability = [],
}: {
  post: string;
  availability?: Availability[];
}) {
  const [start, setStart] = useState("");
  const [zone, setZone] = useState("your local timezone");
  useEffect(
    () => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone),
    [],
  );
  return (
    <form action={requestMeeting}>
      <input type="hidden" name="post" value={post} />
      {!!availability.length && (
        <label>
          Choose an offered time (optional)
          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                const date = new Date(e.target.value);
                setStart(
                  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16),
                );
              }
            }}
          >
            <option value="">
              Choose a window or propose another time below
            </option>
            {availability
              .filter((s) => new Date(s.end).getTime() > Date.now())
              .map((s) => (
                <option key={s.start} value={s.start}>
                  {new Date(s.start).toLocaleString("en-GB", {
                    timeZone: s.zone,
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  –{" "}
                  {new Date(s.end).toLocaleTimeString("en-GB", {
                    timeZone: s.zone,
                    timeStyle: "short",
                  })}{" "}
                  ({s.zone})
                </option>
              ))}
          </select>
        </label>
      )}
      <label>
        Proposed meeting time ({zone})
        <input
          type="datetime-local"
          required
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />
      </label>
      <input
        type="hidden"
        name="starts"
        value={
          start && !isNaN(Date.parse(start))
            ? new Date(start).toISOString()
            : ""
        }
      />
      <label>
        Duration
        <select name="minutes">
          <option value="30">30 minutes</option>
          <option value="60">1 hour</option>
          <option value="90">90 minutes</option>
        </select>
      </label>
      <label>
        What would you like to discuss? (optional)
        <textarea name="message" maxLength={1000} rows={3} />
      </label>
      <label className="check">
        <input type="checkbox" required />I confirm I am available at this time.
      </label>
      <p className="hint">
        Sending confirms your side. The post author must also accept before this
        appears in both members’ upcoming meetings.
      </p>
      <Submit>Confirm my time & send request</Submit>
    </form>
  );
}
