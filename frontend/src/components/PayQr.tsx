"use client";

import {useEffect, useState} from "react";
import {qrSvg} from "@/lib/payLink";

/** Renders a QR code for `value` as inline SVG (scales crisply, prints well). */
export function PayQr({
  value,
  className = "",
  label,
}: {
  value: string;
  className?: string;
  label?: string;
}) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let cancelled = false;
    void qrSvg(value)
      .then((s) => {
        if (!cancelled) setSvg(s);
      })
      .catch(() => {
        if (!cancelled) setSvg("");
      });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <div
      role="img"
      aria-label={label ?? `QR code for ${value}`}
      className={`aspect-square bg-white [&>svg]:block [&>svg]:h-full [&>svg]:w-full ${
        svg ? "" : "animate-pulse rounded-xl bg-paper"
      } ${className}`}
      // qrcode's SVG output is generated locally from our own URL string.
      dangerouslySetInnerHTML={svg ? {__html: svg} : undefined}
    />
  );
}
