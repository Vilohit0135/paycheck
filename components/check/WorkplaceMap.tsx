"use client";

// The workplace map. Leaflet draws it with plain HTML and CSS, so it works in every browser, with or without
// WebGL. The map images are Mapbox's "light" style, served as raster tiles.
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import { MAPBOX_TOKEN, type Workplace } from "@/lib/workplace";

/** Radius of the arrival zone used for clock-in reminders, in meters. */
export const ZONE_METERS = 75;

const TILES = `https://api.mapbox.com/styles/v1/mapbox/light-v11/tiles/512/{z}/{x}/{y}@2x?access_token=${MAPBOX_TOKEN}`;
const ATTRIBUTION =
  '© <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noreferrer">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> <a href="https://www.mapbox.com/map-feedback/" target="_blank" rel="noreferrer">Improve this map</a>';

const PIN_RESULT =
  "display:block;width:16px;height:16px;border-radius:9999px;background:#10231c;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.35);cursor:pointer";
const PIN_SELECTED =
  "display:block;width:26px;height:26px;border-radius:9999px;background:#cdf564;border:3px solid #10231c;box-shadow:0 0 0 4px rgba(205,245,100,.45)";
const PIN_SAVED =
  "display:grid;place-items:center;width:24px;height:24px;border-radius:9999px;background:#10231c;color:#cdf564;border:2px solid #cdf564;font:600 12px/1 ui-monospace,monospace;box-shadow:0 1px 4px rgba(0,0,0,.35)";

const PIN_FOCUS =
  "display:grid;place-items:center;width:34px;height:34px;border-radius:9999px;background:#cdf564;color:#10231c;border:3px solid #10231c;font:700 14px/1 ui-monospace,monospace;box-shadow:0 0 0 6px rgba(205,245,100,.45),0 4px 12px rgba(0,0,0,.25)";

const same = (a: Workplace, b: Workplace | null) => Boolean(b && a.lng === b.lng && a.lat === b.lat);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function WorkplaceMap({
  center,
  results = [],
  selected,
  saved = [],
  interactive = true,
  onMapClick,
  onResultClick,
  onMove,
  focus = null,
  onSavedClick,
  labels = false,
  padding,
  framed = true,
  hint = true,
  className = "h-[460px]",
}: {
  center: { lng: number; lat: number };
  results?: Workplace[];
  selected: Workplace | null;
  /** Workplaces already added as jobs, shown as numbered pins. */
  saved?: Workplace[];
  interactive?: boolean;
  onMapClick?: (lng: number, lat: number) => void;
  onResultClick?: (w: Workplace) => void;
  onMove?: (c: { lng: number; lat: number }) => void;
  /** Index into `saved` of the workplace to fly to and highlight. */
  focus?: number | null;
  onSavedClick?: (index: number) => void;
  /** Show each saved workplace's name next to its pin. */
  labels?: boolean;
  /** Space to keep clear when fitting pins, e.g. for a panel over the map: [x, y] in pixels. */
  padding?: { topLeft: [number, number]; bottomRight: [number, number] };
  framed?: boolean;
  hint?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const lib = useRef<typeof import("leaflet") | null>(null);
  const layers = useRef<{ results: LayerGroup; places: LayerGroup } | null>(null);
  const lastView = useRef("");
  const handlers = useRef({ onMapClick, onResultClick, onMove, onSavedClick });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    handlers.current = { onMapClick, onResultClick, onMove, onSavedClick };
  });

  // Create the map once. Leaflet touches `window`, so it is loaded in the browser only.
  useEffect(() => {
    if (!MAPBOX_TOKEN || !box.current) return;
    let cancelled = false;
    const start = selected ?? center;
    import("leaflet").then((mod) => {
      const L = (mod as unknown as { default?: typeof import("leaflet") }).default ?? mod;
      if (cancelled || !box.current) return;
      lib.current = L;
      const m = L.map(box.current, {
        center: [start.lat, start.lng],
        zoom: selected ? 16 : 12,
        zoomSnap: 0.5,
        zoomControl: false,
        attributionControl: true,
        dragging: interactive,
        scrollWheelZoom: interactive,
        doubleClickZoom: interactive,
        touchZoom: interactive,
        boxZoom: false,
        keyboard: interactive,
      });
      m.attributionControl.setPrefix(false);
      L.tileLayer(TILES, { tileSize: 512, zoomOffset: -1, maxZoom: 20, minZoom: 3, attribution: ATTRIBUTION }).addTo(m);

      if (interactive) {
        L.control.zoom({ position: "topright" }).addTo(m);
        // "Show where I am" button under the zoom buttons.
        const Locate = L.Control.extend({
          onAdd() {
            const btn = L.DomUtil.create("button", "leaflet-bar pg-locate");
            btn.type = "button";
            btn.title = "Show where I am";
            btn.setAttribute("aria-label", "Show where I am");
            btn.innerHTML = "◎";
            L.DomEvent.disableClickPropagation(btn);
            L.DomEvent.on(btn, "click", () => m.locate({ setView: true, maxZoom: 16 }));
            return btn;
          },
        });
        new Locate({ position: "topright" }).addTo(m);
        m.on("click", (e) => handlers.current.onMapClick?.(e.latlng.lng, e.latlng.lat));
        m.on("moveend", () => {
          if (map.current !== m) return; // A fly animation can end after the map is gone.
          const c = m.getCenter();
          handlers.current.onMove?.({ lng: c.lng, lat: c.lat });
        });
      }

      layers.current = { results: L.layerGroup().addTo(m), places: L.layerGroup().addTo(m) };
      map.current = m;
      // The container can still be settling into its final size.
      requestAnimationFrame(() => m.invalidateSize());
      setReady(true);
    });
    return () => {
      cancelled = true;
      const m = map.current;
      map.current = null;
      if (m) {
        m.stop();
        m.off();
        m.remove();
      }
      layers.current = null;
    };
    // The map is created once; later changes are applied by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Search results as small pins.
  useEffect(() => {
    const L = lib.current;
    const g = layers.current;
    if (!ready || !L || !g) return;
    g.results.clearLayers();
    for (const r of results.filter((x) => !same(x, selected))) {
      const label = esc(r.name || r.address);
      L.marker([r.lat, r.lng], {
        icon: L.divIcon({ className: "", html: `<span title="${label}" style="${PIN_RESULT}"></span>`, iconSize: [16, 16], iconAnchor: [8, 8] }),
        keyboard: true,
        title: r.name || r.address,
      })
        .on("click", () => handlers.current.onResultClick?.(r))
        .addTo(g.results);
    }
  }, [ready, results, selected]);

  // Saved workplaces and the one being picked: pins and arrival zones. Then move the camera if the places changed.
  useEffect(() => {
    const L = lib.current;
    const m = map.current;
    const g = layers.current;
    if (!ready || !L || !m || !g) return;
    g.places.clearLayers();
    const zones = [...saved, ...(selected && !saved.some((w) => same(w, selected)) ? [selected] : [])];
    for (const w of zones) {
      L.circle([w.lat, w.lng], {
        radius: ZONE_METERS,
        color: "#10231c",
        weight: 2,
        dashArray: "6 6",
        fillColor: "#cdf564",
        fillOpacity: 0.35,
        interactive: false,
      }).addTo(g.places);
    }
    saved.forEach((w, i) => {
      if (same(w, selected)) return;
      const on = focus === i;
      const pin = on ? PIN_FOCUS : PIN_SAVED;
      const size = on ? 34 : 24;
      const label = labels ? `<span class="pg-pin-label${on ? " is-on" : ""}">${esc(w.name)}</span>` : "";
      const marker = L.marker([w.lat, w.lng], {
        icon: L.divIcon({
          className: labels ? "pg-pin" : "",
          html: `<span class="pg-pin-wrap"><span title="${esc(w.name)}" style="${pin}">${i + 1}</span>${label}</span>`,
          iconSize: labels ? undefined : [size, size],
          iconAnchor: [size / 2, size / 2],
        }),
        interactive: Boolean(onSavedClick),
        keyboard: Boolean(onSavedClick),
        title: w.name,
        zIndexOffset: on ? 900 : 0,
        riseOnHover: true,
      });
      if (onSavedClick) marker.on("click", () => handlers.current.onSavedClick?.(i));
      marker.addTo(g.places);
    });
    if (selected) {
      L.marker([selected.lat, selected.lng], {
        icon: L.divIcon({ className: "", html: `<span style="${PIN_SELECTED}"></span>`, iconSize: [26, 26], iconAnchor: [13, 13] }),
        interactive: false,
        zIndexOffset: 1000,
      }).addTo(g.places);
    }

    // Move the camera only when the places change, not when a name is edited.
    const focused = focus !== null && saved[focus] ? saved[focus] : null;
    const points = selected ? [selected] : focused ? [focused] : results.length ? results : saved;
    const view = points.map((p) => `${p.lng},${p.lat}`).join("|") + (selected ? ":s" : focused ? ":f" : "");
    if (view === lastView.current || !points.length) return;
    lastView.current = view;
    const animate = interactive;
    // Keep pins clear of the hint (top left), the zoom buttons (top right) and any panel over the map.
    const pad = padding ?? (interactive ? { topLeft: [50, 70] as [number, number], bottomRight: [80, 50] as [number, number] } : { topLeft: [40, 40] as [number, number], bottomRight: [40, 40] as [number, number] });
    const zoom = selected ? 16.5 : focused ? 16 : points.length === 1 ? 15 : 15;
    m.flyToBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), {
      paddingTopLeft: pad.topLeft,
      paddingBottomRight: pad.bottomRight,
      maxZoom: zoom,
      animate,
      duration: 0.9,
    });
  }, [ready, selected, saved, results, interactive, focus, labels, onSavedClick, padding]);

  // Resize with the container (e.g. when a full-screen map changes height).
  useEffect(() => {
    if (!ready || !box.current) return;
    const ro = new ResizeObserver(() => map.current?.invalidateSize());
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [ready]);

  if (!MAPBOX_TOKEN) {
    return (
      <div className={`grid place-items-center rounded-2xl border border-dashed border-line bg-card p-6 text-center text-sm text-ink-soft ${className}`}>
        <p>The map needs a Mapbox token. Add NEXT_PUBLIC_MAPBOX_TOKEN to .env.local and restart. You can still search by name or use the sample workplace.</p>
      </div>
    );
  }

  return (
    <div className={`pg-map relative isolate overflow-hidden bg-line-soft ${framed ? "rounded-2xl border border-line" : ""} ${className}`}>
      <div ref={box} className="h-full w-full" />
      {interactive && hint && (
        <p className="pointer-events-none absolute top-3 left-3 z-[500] rounded-md bg-card/90 px-2 py-1 text-xs text-ink-soft shadow-sm">
          Drag to move, scroll or pinch to zoom{onMapClick ? ", tap to drop a pin" : ""}
        </p>
      )}
    </div>
  );
}
