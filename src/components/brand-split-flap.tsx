import { Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import primary from "@/assets/bwaqto/bwaqto.svg?no-inline";
import alternate from "@/assets/bwaqto/bwa2to.svg?no-inline";
import { useI18n } from "@/lib/i18n";
import "./brand-split-flap.css";

type Glyph = "q" | "2";
type Phase = "q" | "to-two" | "2" | "to-q";

function Half({ glyph, face }: { glyph: Glyph; face: "upper" | "lower" | "falling" | "landing" }) {
  const source = glyph === "q" ? primary : alternate;
  return (
    <div className={"flap-half flap-" + face}>
      <svg viewBox="160 11 56 82" aria-hidden="true" focusable="false">
        <use href={source + "#glyph-" + glyph} />
      </svg>
    </div>
  );
}

export function BrandSplitFlap({ compact = false }: { compact?: boolean }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const stage = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [slow, setSlow] = useState(false);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<Phase>("q");
  const [staticGlyph, setStaticGlyph] = useState<Glyph>("q");
  const foldDuration = slow ? 1600 : 740;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(preference.matches);
      if (preference.matches) {
        setRun(0);
        setPhase("q");
        setStaticGlyph("q");
      }
    };
    sync();
    preference.addEventListener("change", sync);
    const target = stage.current;
    const observer: IntersectionObserver | undefined =
      target && "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              if (!entry?.isIntersecting || entry.intersectionRatio < 0.55) return;
              observer?.disconnect();
              if (!preference.matches) setRun((current) => current || 1);
            },
            { threshold: 0.55 },
          )
        : undefined;
    if (target) observer?.observe(target);
    return () => {
      preference.removeEventListener("change", sync);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (run === 0 || reduced) return;
    setPhase("q");
    const lead = 180;
    const returnAt = lead + foldDuration + (slow ? 1300 : 1000);
    const timers = [
      window.setTimeout(() => setPhase("to-two"), lead),
      window.setTimeout(() => setPhase("2"), lead + foldDuration),
      window.setTimeout(() => setPhase("to-q"), returnAt),
      window.setTimeout(() => setPhase("q"), returnAt + foldDuration),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [run, reduced, slow, foldDuration]);

  const turning = !reduced && (phase === "to-two" || phase === "to-q");
  const current: Glyph = reduced ? staticGlyph : phase === "2" || phase === "to-q" ? "2" : "q";
  const next = current === "q" ? "2" : "q";
  const playLabel = ar ? "شغّل الحركة" : "Play flip";
  const replayLabel = ar ? "أعِد تشغيل الحركة" : "Replay flip";
  const action = reduced
    ? (ar ? "اعرض " : "Show ") + "bwa" + next + "to"
    : run === 0
      ? playLabel
      : replayLabel;
  return (
    <div
      className={compact ? "brand-split-flap brand-split-flap--compact" : "brand-split-flap"}
      aria-hidden={compact || undefined}
      ref={stage}
      style={{ "--fold-duration": foldDuration + "ms" } as CSSProperties}
    >
      <div className="flap-field">
        <div
          className="flap-word"
          dir="ltr"
          role="img"
          aria-label={reduced && staticGlyph === "2" ? "bwa2to" : "bwaqto"}
          data-phase={reduced ? staticGlyph : phase}
        >
          <svg className="flap-fixed" viewBox="0 0 308 96" aria-hidden="true" focusable="false">
            {["b", "w", "a"].map((glyph) => (
              <use key={glyph} href={primary + "#glyph-" + glyph} />
            ))}
            <g transform="translate(10 0)">
              <use href={primary + "#glyph-t"} />
              <use href={primary + "#glyph-o"} />
            </g>
          </svg>
          <div className="flap-case" aria-hidden="true">
            <Half face="upper" glyph={turning ? next : current} />
            <Half face="lower" glyph={current} />
            {turning && <Half key={"out-" + phase} face="falling" glyph={current} />}
            {turning && <Half key={"in-" + phase} face="landing" glyph={next} />}
            <div className="flap-hinge" />
          </div>
        </div>
      </div>
      {!compact && (
        <div className="flap-controls">
          <button
            type="button"
            className="flap-replay"
            onClick={() => (reduced ? setStaticGlyph(next) : setRun((value) => value + 1))}
          >
            {run === 0 ? (
              <Play size={15} aria-hidden="true" />
            ) : (
              <RotateCcw size={15} aria-hidden="true" />
            )}
            {action}
          </button>
          {!reduced && (
            <label className="flap-speed">
              <input
                type="checkbox"
                checked={slow}
                onChange={(event) => setSlow(event.target.checked)}
              />
              {ar ? "بالحركة البطيئة" : "Slow motion"}
            </label>
          )}
        </div>
      )}
    </div>
  );
}
