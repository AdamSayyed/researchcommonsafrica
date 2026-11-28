"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import Link from "next/link";
type Location = {
  city: string;
  people: { id: string; name: string; field: string }[];
};
export default function MemberMap({ locations }: { locations: Location[] }) {
  const [ready, setReady] = useState(false),
    [selected, setSelected] = useState(""),
    [status, setStatus] = useState("Loading map…");
  const host = useRef<HTMLDivElement>(null),
    map = useRef<google.maps.Map | null>(null);
  const points = useRef(new Map<string, google.maps.LatLng>()),
    bounds = useRef<google.maps.LatLngBounds | null>(null);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  useEffect(() => {
    if (!ready || !host.current) return;
    let disposed = false;
    const markers: google.maps.marker.AdvancedMarkerElement[] = [];
    const grouped = new Map<string, {pin: HTMLDivElement; marker: google.maps.marker.AdvancedMarkerElement; count: number}>();
    async function draw() {
      const { Map } = (await google.maps.importLibrary(
        "maps",
      )) as google.maps.MapsLibrary;
      const { AdvancedMarkerElement } = (await google.maps.importLibrary(
        "marker",
      )) as google.maps.MarkerLibrary;
      if (disposed || !host.current) return;
      const canvas = new Map(host.current, {
        center: { lat: 3, lng: 20 },
        zoom: 3,
        mapId: "DEMO_MAP_ID",
        streetViewControl: false,
        mapTypeControl: false,
      });
      map.current = canvas;
      bounds.current = new google.maps.LatLngBounds();
      points.current.clear();
      const geocoder = new google.maps.Geocoder();
      let failed = 0;
      for (const location of locations) {
        if (disposed) return;
        try {
          const { results } = await geocoder.geocode({
            address: location.city,
          });
          if (disposed) return;
          const position = results[0]?.geometry.location;
          if (!position) {
            failed++;
            continue;
          }
          points.current.set(location.city, position);
          bounds.current.extend(position);
          const locationKey = position.toUrlValue(4);
          const existing = grouped.get(locationKey);
          if (existing) {
            existing.count += location.people.length;
            existing.pin.textContent = String(existing.count);
            existing.marker.title = location.city + " — " + existing.count + " members";
            continue;
          }
          const pin = document.createElement("div");
          pin.className = "member-pin";
          pin.textContent = String(location.people.length);
          const marker = new AdvancedMarkerElement({
            map: canvas,
            position,
            content: pin,
            title: location.city + " — " + location.people.length + " members",
          });
          marker.addListener("click", () => {
            setSelected(location.city);
            canvas.panTo(position);
            canvas.setZoom(10);
          });
          markers.push(marker);
          grouped.set(locationKey, {pin, marker, count:location.people.length});
        } catch {
          failed++;
        }
        if (disposed) return;
        setStatus(
          "Located " +
            points.current.size +
            " of " +
            locations.length +
            " cities…",
        );
      }
      if (points.current.size) {
        canvas.fitBounds(bounds.current!, 50);
        if (points.current.size === 1) canvas.setZoom(9);
      }
      setStatus(
        failed
          ? failed +
              " location(s) could not be placed. All members are still listed below."
          : locations.length
            ? "All " +
              points.current.size +
              " member cities shown. Click a pin to see members."
            : "Members who opt in will appear here.",
      );
    }
    draw().catch(() => {
      if (!disposed)
        setStatus(
          "Google Maps could not load. You can still browse the member list.",
        );
    });
    return () => {
      disposed = true;
      markers.forEach((marker) => (marker.map = null));
    };
  }, [ready, locations]);
  function focus(city: string) {
    setSelected(city);
    const point = points.current.get(city);
    if (point) {
      map.current?.panTo(point);
      map.current?.setZoom(10);
    } else if (!city && bounds.current && !bounds.current.isEmpty())
      map.current?.fitBounds(bounds.current, 50);
  }
  const visible = selected
    ? locations.filter((l) => l.city === selected || (points.current.has(selected) && points.current.get(l.city)?.toUrlValue(4) === points.current.get(selected)?.toUrlValue(4)))
    : locations;
  return (
    <div className="map-layout">
      <aside className="card">
        <h2>Explore your community</h2>
        <label>
          Member locations
          <select value={selected} onChange={(e) => focus(e.target.value)}>
            <option value="">All member locations</option>
            {locations.map((l) => (
              <option key={l.city}>{l.city}</option>
            ))}
          </select>
        </label>
        <button type="button" className="secondary" onClick={() => focus("")}>
          Show all pins
        </button>
        <p className="hint">
          City-level pins group members in the same city. Only members who opt
          in are shown.
        </p>
        <div className="map-members">
          {visible.map((l) => (
            <section key={l.city}>
              <h3>
                {l.city} ({l.people.length})
              </h3>
              {l.people.map((p) => (
                <p key={p.id}>
                  <Link href={"/members/" + p.id}>
                    <strong>{p.name}</strong>
                  </Link>
                  <br />
                  <small>{p.field}</small>
                </p>
              ))}
            </section>
          ))}
        </div>
      </aside>
      <div>
        <div
          className="google-member-map"
          ref={host}
          aria-label="Google map of member locations"
        />
        <p className="hint" role="status">
          {key
            ? status
            : "The interactive map is being configured. Member locations are listed alongside."}
        </p>
      </div>
      {key && (
        <Script
          id="member-google-maps"
          src={
            "https://maps.googleapis.com/maps/api/js?key=" +
            encodeURIComponent(key) +
            "&v=weekly"
          }
          onReady={() => setReady(true)}
          onError={() =>
            setStatus(
              "Google Maps could not load. You can still browse the member list.",
            )
          }
        />
      )}
    </div>
  );
}
