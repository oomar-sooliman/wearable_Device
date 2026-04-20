import { useEffect, useRef } from "react";

interface ECGGraphProps {
  color?: string;
  height?: number;
  speed?: number;
  lineWidth?: number;
  gridColor?: string;
  bgColor?: string;
}

// Generate a classic ECG waveform value at normalized time t
function ecgValue(t: number): number {
  // Normalize t to [0, 1) period
  const tp = ((t % 1) + 1) % 1;

  // P wave: small rounded bump
  if (tp < 0.13) {
    const x = (tp - 0.065) / 0.065;
    return 0.15 * Math.exp(-x * x * 10);
  }
  // PQ segment: flat
  if (tp < 0.20) return 0;
  // Q dip
  if (tp < 0.23) {
    const x = (tp - 0.20) / 0.03;
    return -0.18 * Math.sin(x * Math.PI);
  }
  // R spike (tall sharp peak)
  if (tp < 0.28) {
    const x = (tp - 0.23) / 0.05;
    return Math.sin(x * Math.PI);
  }
  // S wave (dip below baseline)
  if (tp < 0.34) {
    const x = (tp - 0.28) / 0.06;
    return -0.28 * Math.sin(x * Math.PI);
  }
  // ST segment
  if (tp < 0.42) return 0;
  // T wave: broad rounded bump
  if (tp < 0.60) {
    const x = (tp - 0.51) / 0.09;
    return 0.32 * Math.exp(-x * x * 6);
  }
  // Flat baseline
  return 0;
}

export function ECGGraph({
  color = "#0ea5e9",
  height = 80,
  speed = 1.5,
  lineWidth = 2,
  gridColor = "rgba(148,163,184,0.15)",
  bgColor = "transparent",
}: ECGGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ offset: 0, lastTime: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth || 400;
      canvas.height = canvas.offsetHeight || height;
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (timestamp: number) => {
      const { lastTime, offset } = stateRef.current;
      const delta = lastTime === 0 ? 0 : Math.min((timestamp - lastTime) / 1000, 0.05);
      stateRef.current.lastTime = timestamp;
      stateRef.current.offset = offset + delta * speed;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const mid = h * 0.5;
      const amp = h * 0.38;

      // Clear
      ctx.clearRect(0, 0, w, h);

      // Fill background
      if (bgColor !== "transparent") {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, w, h);
      }

      // Grid lines
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 0.5;
      const cols = 10;
      const rows = 4;
      for (let c = 0; c <= cols; c++) {
        const x = (c / cols) * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        const y = (r / rows) * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Calculate head position (moving right)
      const cyclesVisible = 3.5; // how many ECG cycles fit on screen
      const headX = (stateRef.current.offset * (w / cyclesVisible)) % w;

      // Draw ECG waveform
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      let started = false;
      for (let px = 0; px < w; px++) {
        // Check if this pixel is in the erased zone (just behind head)
        const eraseZone = 24;
        let distFromHead = px - headX;
        if (distFromHead < 0) distFromHead += w;

        if (distFromHead < eraseZone) {
          // In erased zone — commit current path and skip
          if (started) {
            ctx.stroke();
            ctx.beginPath();
            started = false;
          }
          continue;
        }

        // Time at this pixel (px=headX means current time)
        const t = stateRef.current.offset - (w - px) / (w / cyclesVisible);
        const y = mid - ecgValue(t) * amp;

        if (!started) {
          ctx.moveTo(px, y);
          started = true;
        } else {
          ctx.lineTo(px, y);
        }
      }
      if (started) ctx.stroke();

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
    };
  }, [color, speed, lineWidth, gridColor, bgColor, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: `${height}px`, display: "block" }}
    />
  );
}
