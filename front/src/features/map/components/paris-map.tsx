"use client";

import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { StyleSpecification } from "maplibre-gl";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const PARIS_CENTER: [number, number] = [2.3522, 48.8566];
const GLOBE_ZOOM = 3.3;
const PIN_COLOR = "#005694";
const PIN_WIDTH = 32;
const PIN_HEIGHT = 40;

const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

function cartoTileUrl(subdomain: "a" | "b" | "c", path: string) {
  const key = process.env.CARTO_API_KEY?.trim();
  const url = `https://${subdomain}.basemaps.cartocdn.com/${path}/{z}/{x}/{y}.png`;
  return key ? `${url}?key=${encodeURIComponent(key)}` : url;
}

/** Tuiles raster : évite les erreurs MapLibre « Expected number, found null » sur certains styles GL + MVT. */
function cartoRasterStyle(dark: boolean): StyleSpecification {
  const path = dark ? "dark_all" : "light_all";
  return {
    version: 8,
    projection: { type: "globe" },
    sky: {
      "sky-color": dark ? "#0b1020" : "#9ec4e4",
      "horizon-color": dark ? "#1c2a44" : "#f7f4ef",
      "atmosphere-blend": 0.85,
    },
    sources: {
      carto: {
        type: "raster",
        tiles: [
          cartoTileUrl("a", path),
          cartoTileUrl("b", path),
          cartoTileUrl("c", path),
        ],
        tileSize: 256,
        attribution: CARTO_ATTRIBUTION,
      },
    },
    layers: [
      { id: "carto", type: "raster", source: "carto", minzoom: 0, maxzoom: 20 },
    ],
  };
}

const subscribeHtmlDarkClass = (onStoreChange: () => void) => {
  const root = document.documentElement;
  const observer = new MutationObserver(onStoreChange);
  observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

const getHtmlDarkClassSnapshot = () =>
  document.documentElement.classList.contains("dark");

const getHtmlDarkClassServerSnapshot = () => false;

const collapseMapLibreAttribution = (map: maplibregl.Map) => {
  const attrib = map.getContainer().querySelector(".maplibregl-ctrl-attrib");
  if (!(attrib instanceof HTMLElement)) return;
  attrib.removeAttribute("open");
  attrib.classList.remove("maplibregl-compact-show");
};

const wrapLabelLines = (
  context: CanvasRenderingContext2D,
  label: string,
  maxWidth: number,
) => {
  const words = label.split(/\s+/).filter(Boolean);
  const lines: Array<string> = [];
  let currentLine = "";

  for (const word of words) {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;
    if (context.measureText(nextLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = nextLine;
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines;
};

/** Image unique : la pointe du poinçon est le bord bas, ancré sur Paris par la couche symbole. */
const createParisMarkerImage = (label: string, dark: boolean) => {
  const font = "600 13px Roboto, Arial, sans-serif";
  const maxTextWidth = 240;
  const lineHeight = 18;
  const paddingX = 12;
  const paddingY = 8;
  const gap = 6;
  const pixelRatio = 2;
  const measureCanvas = document.createElement("canvas");
  const measureContext = measureCanvas.getContext("2d");
  if (!measureContext) return null;

  measureContext.font = font;
  const lines = wrapLabelLines(measureContext, label, maxTextWidth);
  const textWidth = Math.max(
    ...lines.map((line) => measureContext.measureText(line).width),
    0,
  );
  const bubbleWidth = Math.ceil(textWidth + paddingX * 2);
  const bubbleHeight = Math.ceil(lines.length * lineHeight + paddingY * 2);
  const width = Math.max(bubbleWidth, PIN_WIDTH);
  const height = bubbleHeight + gap + PIN_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  const context = canvas.getContext("2d");
  if (!context) return null;

  context.scale(pixelRatio, pixelRatio);
  const bubbleX = (width - bubbleWidth) / 2;
  const radius = 8;
  context.beginPath();
  context.moveTo(bubbleX + radius, 0);
  context.arcTo(bubbleX + bubbleWidth, 0, bubbleX + bubbleWidth, bubbleHeight, radius);
  context.arcTo(bubbleX + bubbleWidth, bubbleHeight, bubbleX, bubbleHeight, radius);
  context.arcTo(bubbleX, bubbleHeight, bubbleX, 0, radius);
  context.arcTo(bubbleX, 0, bubbleX + bubbleWidth, 0, radius);
  context.closePath();
  context.fillStyle = dark ? "rgba(26, 26, 26, 0.95)" : "rgba(255, 255, 255, 0.95)";
  context.fill();
  context.lineWidth = 1;
  context.strokeStyle = PIN_COLOR;
  context.stroke();
  context.font = font;
  context.fillStyle = dark ? "#ffffff" : "#111111";
  context.textAlign = "center";
  context.textBaseline = "middle";
  lines.forEach((line, index) => {
    context.fillText(
      line,
      width / 2,
      paddingY + lineHeight * index + lineHeight / 2,
    );
  });

  context.save();
  context.translate((width - PIN_WIDTH) / 2, bubbleHeight + gap);
  context.scale(PIN_WIDTH / 24, PIN_HEIGHT / 36);
  context.fillStyle = PIN_COLOR;
  context.fill(
    new Path2D(
      "M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z",
    ),
  );
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(12, 11, 3.5, 0, Math.PI * 2);
  context.fill();
  context.restore();

  return {
    image: context.getImageData(0, 0, canvas.width, canvas.height),
    pixelRatio,
  };
};

const addParisMarker = (
  map: maplibregl.Map,
  label: string,
  dark: boolean,
) => {
  const image = createParisMarkerImage(label, dark);
  if (!image) return;

  map.addImage("paris-marker", image.image, { pixelRatio: image.pixelRatio });
  map.addSource("paris", {
    type: "geojson",
    data: {
      type: "Feature",
      properties: {},
      geometry: { type: "Point", coordinates: PARIS_CENTER },
    } as const,
  });
  map.addLayer({
    id: "paris-marker",
    type: "symbol",
    source: "paris",
    layout: {
      "icon-image": "paris-marker",
      "icon-anchor": "bottom",
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-pitch-alignment": "viewport",
      "icon-rotation-alignment": "viewport",
    },
  });
};

export const ParisMap = () => {
  const { t } = useI18n();
  const availabilityLabel = t.about.mapAvailability;
  const containerRef = useRef<HTMLDivElement>(null);
  const isDark = useSyncExternalStore(
    subscribeHtmlDarkClass,
    getHtmlDarkClassSnapshot,
    getHtmlDarkClassServerSnapshot,
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = new maplibregl.Map({
      container: el,
      style: cartoRasterStyle(isDark),
      center: PARIS_CENTER,
      zoom: GLOBE_ZOOM,
      interactive: false,
    });

    map.scrollZoom.disable();
    map.boxZoom.disable();
    map.dragRotate.disable();
    map.dragPan.disable();
    map.keyboard.disable();
    map.doubleClickZoom.disable();
    map.touchZoomRotate.disable();

    collapseMapLibreAttribution(map);

    const onReady = () => {
      collapseMapLibreAttribution(map);
      map.setProjection({ type: "globe" });
      map.jumpTo({ center: PARIS_CENTER, zoom: GLOBE_ZOOM });
      addParisMarker(map, availabilityLabel, isDark);
    };

    if (map.isStyleLoaded()) {
      onReady();
    } else {
      map.once("load", onReady);
    }

    return () => {
      map.remove();
    };
  }, [isDark, availabilityLabel]);

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        className={`h-[min(50vh,420px)] w-full md:h-[min(55vh,480px)] ${isDark ? "bg-[#0b1020]" : "bg-[#9ec4e4]"}`}
        role="img"
        aria-label={availabilityLabel}
      />
    </div>
  );
};
