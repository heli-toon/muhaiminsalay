import { useMemo } from 'react';
import { generateQrMatrix } from '../lib/qrcode';

interface QrCodeSvgProps {
  value: string;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  label?: string;
}

export default function QrCodeSvg({
  value,
  darkColor = '#111115',
  lightColor = '#f7f3eb',
  className = 'w-full h-full',
  label = 'QR Code',
}: QrCodeSvgProps) {
  const { size, pathData } = useMemo(() => {
    const matrix = generateQrMatrix(value);
    const n = matrix.length;
    const segments: string[] = [];

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          segments.push(`M${c},${r}h1v1h-1z`);
        }
      }
    }

    return {
      size: n,
      pathData: segments.join(''),
    };
  }, [value]);

  const quietZone = 3;
  const total = size + quietZone * 2;

  return (
    <svg
      viewBox={`${-quietZone} ${-quietZone} ${total} ${total}`}
      className={className}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect
        x={-quietZone}
        y={-quietZone}
        width={total}
        height={total}
        fill={lightColor}
      />
      <path d={pathData} fill={darkColor} />
    </svg>
  );
}
