import { Pause, Play } from "lucide-react";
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

export function BrandSplitFlap({
  compact = false,
  paused = false,
}: {
  compact?: boolean;
  paused?: boolean;
}) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const word = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [slow, setSlow] = useState(false);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [phase, setPhase] = useState<Phase>("q");
  const [staticGlyph, setStaticGlyph] = useState<Glyph>("q");
  const playing = inView && tabVisible && !reduced && !paused && !manuallyPaused;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setReduced(preference.matches);
      if (preference.matches) setStaticGlyph("q");
    };
    const syncVisibility = () => setTabVisible(document.visibilityState === "visible");
    syncPreference();
    syncVisibility();
    preference.addEventListener("change", syncPreference);
    document.addEventListener("visibilitychange", syncVisibility);
    const target = word.current;
    const observer =
      target && "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)))
        : null;
    if (target && observer) observer.observe(target);
    else setInView(true);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      preference.removeEventListener("change", syncPreference);
    };
  }, []);

  useEffect(() => {
    if (!playing) {
      // Leave the incoming face readable, even when playback stops mid-fold.
      if (reduced) setPhase("q");
      else if (phase === "to-two") setPhase("2");
      else if (phase === "to-q") setPhase("q");
      return;
    }
    if (phase === "to-two" || phase === "to-q") return;
    const hold = window.setTimeout(
      () => setPhase(phase === "q" ? "to-two" : "to-q"),
      slow ? 1450 : 1050,
    );
    return () => window.clearTimeout(hold);
  }, [phase, playing, reduced, slow]);

  const turning = playing && (phase === "to-two" || phase === "to-q");
  const current: Glyph = reduced ? staticGlyph : phase === "2" || phase === "to-q" ? "2" : "q";
  const next = current === "q" ? "2" : "q";
  const action = reduced
    ? (ar ? "اعرض " : "Show ") + "bwa" + next + "to"
    : manuallyPaused
      ? ar
        ? "استئناف الحركة"
        : "Resume motion"
      : ar
        ? "إيقاف الحركة مؤقتًا"
        : "Pause motion";
  return (
    <div
      className={compact ? "brand-split-flap brand-split-flap--compact" : "brand-split-flap"}
      aria-hidden={compact || undefined}
      style={{ "--fold-duration": (slow ? 1600 : 740) + "ms" } as CSSProperties}
    >
      <div className="flap-field">
        <div
          ref={word}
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
          <div
            className="flap-case"
            aria-hidden="true"
            onAnimationEnd={(event) => {
              if (turning && event.animationName === "brand-flap-land") setPhase(next);
            }}
          >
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
            className="flap-toggle"
            onClick={() => (reduced ? setStaticGlyph(next) : setManuallyPaused((value) => !value))}
          >
            {reduced || manuallyPaused ? (
              <Play size={15} aria-hidden="true" />
            ) : (
              <Pause size={15} aria-hidden="true" />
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
