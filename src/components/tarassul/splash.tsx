import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ORG } from "@/data/session";
import { Emblem } from "./logo";

/** Opening screen shown once per browser session before the login panel. */
export function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setLeaving(true), reduced ? 900 : 2700);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onDone, 380);
    return () => window.clearTimeout(timer);
  }, [leaving, onDone]);
  return (
    <div className={`splash ${leaving ? "splash-leaving" : ""}`} dir="rtl" role="status">
      <div className="splash-stage">
        <div className="splash-mark">
          <span className="splash-halo" aria-hidden="true" />
          <Emblem size={176} />
        </div>
        <p className="splash-country">{ORG.country}</p>
        <h1>{ORG.name}</h1>
        <p className="splash-system">{ORG.system}</p>
        <div className="splash-loader" aria-label="جارٍ فتح النظام">
          <i />
          <i />
          <i />
        </div>
      </div>
      <Button variant="ghost" size="sm" className="splash-skip" onClick={() => setLeaving(true)}>
        تخطي
      </Button>
    </div>
  );
}
