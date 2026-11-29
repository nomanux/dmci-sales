import { useMemo } from "react";
import qrcode from "qrcode-generator";

/** QR code for a link, drawn as one SVG path (copy of mydmci/src/QrCode.tsx). Used by the invite link card. */
export default function QrCode({ value, size = 124 }: { value: string; size?: number }) {
  const { n, d } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let path = "";
    for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
    return { n: count, d: path };
  }, [value]);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label={`QR code for ${value}`}>
      <path d={d} fill="#000" />
    </svg>
  );
}
