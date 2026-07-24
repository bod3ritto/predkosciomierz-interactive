
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Gauge, Flame } from "lucide-react";
import { motion } from "framer-motion";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speed, setSpeed] = useState(0);
  const [isPressed, setIsPressed] = useState(false);
  const [pedalDepression, setPedalDepression] = useState(0); // 0 do 100% wciśnięcia pedału
  
  const isPressedRef = useRef(false);
  const currentSpeedRef = useRef(0);

  // Sync ref z stanem wciśnięcia
  useEffect(() => {
    isPressedRef.current = isPressed;
  }, [isPressed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    let pedalPercent = 0; // stopień wciśnięcia pedału
    let speedVal = 0; // aktualna prędkość km/h

    const render = () => {
      ctx.fillStyle = "rgba(9, 9, 11, 0.2)";
      ctx.fillRect(0, 0, width, height);

      // Logika przytrzymania przycisku
      if (isPressedRef.current) {
        // Im dłużej trzymasz, tym głębiej wpada pedał i tym szybciej przyrasta prędkość
        pedalPercent = Math.min(100, pedalPercent + 1.8);
        const acceleration = 0.4 + (pedalPercent / 100) * 1.8;
        speedVal = Math.min(260, speedVal + acceleration);
      } else {
        // Po puszczeniu pedał wraca, a pojazd wyhamowuje silnikiem
        pedalPercent = Math.max(0, pedalPercent - 4);
        speedVal = Math.max(0, speedVal - 1.2);
      }

      currentSpeedRef.current = speedVal;
      setSpeed(Math.round(speedVal));
      setPedalDepression(Math.round(pedalPercent));

      const cx = width / 2;
      const cy = height / 2 + 20;
      const radius = Math.min(width, height) * 0.28;

      // Tło tarczy
      ctx.beginPath();
      ctx.arc(cx, cy, radius, Math.PI * 0.75, Math.PI * 2.25);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 18;
      ctx.stroke();

      // Łuk prędkości
      const speedRatio = Math.min(speedVal / 260, 1);
      const activeAngle = Math.PI * 0.75 + speedRatio * (Math.PI * 1.5);

      const grad = ctx.createConicGradient(Math.PI * 0.75, cx, cy);
      grad.addColorStop(0, "#818cf8");
      grad.addColorStop(0.5, "#a78bfa");
      grad.addColorStop(1, "#f43f5e");

      ctx.beginPath();
      ctx.arc(cx, cy, radius, Math.PI * 0.75, activeAngle);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.stroke();

      // Skala z podziałką
      const totalTicks = 26;
      for (let i = 0; i <= totalTicks; i++) {
        const tickAngle = Math.PI * 0.75 + (i / totalTicks) * (Math.PI * 1.5);
        const isMajor = i % 2 === 0;
        const tickInner = radius - (isMajor ? 32 : 24);
        const tickOuter = radius - 20;

        const x1 = cx + Math.cos(tickAngle) * tickInner;
        const y1 = cy + Math.sin(tickAngle) * tickInner;
        const x2 = cx + Math.cos(tickAngle) * tickOuter;
        const y2 = cy + Math.sin(tickAngle) * tickOuter;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = tickAngle <= activeAngle ? "#a78bfa" : "rgba(255, 255, 255, 0.15)";
        ctx.lineWidth = isMajor ? 3 : 1.5;
        ctx.stroke();

        if (isMajor) {
          const val = Math.round((i / totalTicks) * 260);
          const tx = cx + Math.cos(tickAngle) * (radius - 52);
          const ty = cy + Math.sin(tickAngle) * (radius - 52);
          ctx.fillStyle = tickAngle <= activeAngle ? "#fafafa" : "rgba(255, 255, 255, 0.3)";
          ctx.font = "bold 13px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${val}`, tx, ty);
        }
      }

      // Wskazówka
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(activeAngle);

      ctx.beginPath();
      ctx.moveTo(-6, -10);
      ctx.lineTo(radius - 18, 0);
      ctx.lineTo(-6, 10);
      ctx.fillStyle = "#f43f5e";
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 18;
      ctx.fill();

      ctx.restore();

      // Środek tarczy
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#09090b";
      ctx.fill();
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 4;
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative min-h-[calc(100dvh-72px)] w-full overflow-hidden bg-[#09090b]">
      {/* Powrót */}
      <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6">
        <a href="#" className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-black/40 px-3.5 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm text-text-secondary backdrop-blur-md transition-colors hover:border-accent/40 hover:text-text-primary">
          <ArrowLeft size={16} /> Powrót do projektów
        </a>
      </div>

      {/* Nagłówek i odczyt prędkości */}
      <div className="pointer-events-none absolute top-16 sm:top-12 left-1/2 z-10 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 text-center px-4">
        <div className="inline-flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/15 px-3 py-1 text-accent mb-1.5 sm:mb-2">
          <Gauge size={16} />
          <span className="text-xs sm:text-sm font-semibold">Gauge & Acceleration Demo</span>
        </div>
        <h1 className="text-xl font-bold text-text-primary sm:text-3xl">
          Interaktywny Prędkościomierz
        </h1>
        <div className="mt-2 sm:mt-3 text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-mono">
          {speed} <span className="text-base font-normal text-text-muted">km/h</span>
        </div>
      </div>

      {/* Przycisk Pedał Gazu (Hold to accelerate) */}
      <div className="absolute bottom-4 sm:bottom-10 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2 text-xs font-medium text-text-muted">
          <Flame size={16} className={isPressed ? "text-rose-400 animate-bounce" : "text-text-muted"} />
          <span>Wciśnięcie pedału:</span>
          <span className="font-mono font-bold text-accent">{pedalDepression}%</span>
        </div>

        {/* PRZYCISK PEDAŁU GAZU (HOLD BUTTON) */}
        <motion.button
          onMouseDown={() => setIsPressed(true)}
          onMouseUp={() => setIsPressed(false)}
          onMouseLeave={() => setIsPressed(false)}
          onTouchStart={() => setIsPressed(true)}
          onTouchEnd={() => setIsPressed(false)}
          whileTap={{ scale: 0.95 }}
          className={`relative flex h-28 w-24 sm:h-36 sm:w-28 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border-2 p-2.5 sm:p-3 transition-all duration-150 select-none shadow-2xl ${
            isPressed
              ? "border-rose-500 bg-rose-500/10 shadow-rose-500/20"
              : "border-white/20 bg-neutral-900/80 hover:border-accent/40"
          }`}
        >
          {/* Efekt wciśnięcia / wypełnienia pedału */}
          <div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-rose-600/40 via-accent/30 to-transparent transition-all duration-75"
            style={{ height: `${pedalDepression}%` }}
          />

          {/* Żebrowanie pedału gazu */}
          <div className="relative z-10 w-full space-y-2 pt-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-1.5 w-full rounded-full bg-black/60 border-b border-white/10" />
            ))}
          </div>

          <div className="relative z-10 text-center">
            <span className={`text-xs font-bold uppercase tracking-wider block ${isPressed ? "text-rose-400" : "text-text-primary"}`}>
              {isPressed ? "GAZ!!!" : "NACIŚNIJ i PRZYTRZYMAJ"}
            </span>
            <span className="text-[10px] text-text-muted mt-0.5 block">
              {isPressed ? "Przyspieszanie..." : "Dodaj gazu"}
            </span>
          </div>
        </motion.button>
      </div>

      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
