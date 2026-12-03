import QRCode from "qrcode";
import {useEffect, useState} from "react";

/** QR code rendered locally as inline SVG. Nothing is sent to a QR service. */
export function QrCode({value, size = 96, label}: {value: string; size?: number; label?: string}) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, {type: "svg", margin: 0, errorCorrectionLevel: "M", color: {dark: "#0a0a0a", light: "#ffffff"}})
      .then((s) => !cancelled && setSvg(s))
      .catch(() => !cancelled && setSvg(""));
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <div
      className="hk-qr"
      role="img"
      aria-label={label ?? `QR code for ${value}`}
      style={{width: size, height: size}}
      dangerouslySetInnerHTML={{__html: svg}}
    />
  );
}
