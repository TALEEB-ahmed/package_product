import { useEffect, useState } from "react";
import image1 from "../assets/image1.webp";

export default function Loading({ onComplete }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaveDelay = reducedMotion ? 200 : 1450;
    const removeDelay = window.setTimeout(onComplete, leaveDelay + 350);
    const leaveTimer = window.setTimeout(() => setLeaving(true), leaveDelay);

    return () => {
      window.clearTimeout(removeDelay);
      window.clearTimeout(leaveTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`site-loader ${leaving ? "site-loader--leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="جاري تحميل المتجر"
      dir="rtl"
    >
      <div className="site-loader__glow site-loader__glow--one" aria-hidden="true" />
      <div className="site-loader__glow site-loader__glow--two" aria-hidden="true" />

      <div className="site-loader__content">
        <div className="site-loader__toy-wrap" aria-hidden="true">
          <span className="site-loader__orbit site-loader__orbit--outer" />
          <span className="site-loader__orbit site-loader__orbit--inner" />
          <img className="site-loader__toy" src={image1} alt="" />
          <span className="site-loader__sparkle site-loader__sparkle--one">✦</span>
          <span className="site-loader__sparkle site-loader__sparkle--two">✧</span>
        </div>

        <p className="site-loader__eyebrow">مرحباً بكم في</p>
        <h1 className="site-loader__title">العاب اطفال</h1>
        <p className="site-loader__message">نحضّر لكم عالماً مليئاً بالمرح</p>

        <div className="site-loader__progress" aria-hidden="true">
          <span className="site-loader__progress-bar" />
        </div>
        <span className="site-loader__loading-text">جاري التحميل...</span>
      </div>
    </div>
  );
}