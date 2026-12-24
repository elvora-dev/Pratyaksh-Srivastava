import Lenis from "lenis";
import { entrances } from "./entrances";

const breakpoint = () =>
  innerWidth >= 1200 ? 0 : innerWidth >= 810 ? 1 : innerWidth >= 390 ? 2 : 3;
export function startSiteMotion(page) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  let cleanup = () => {};
  function configure() {
    cleanup();
    if (preference.matches) return;
    // The project uses intensity 7. The free scroll component maps its first
    // 50 intensity points linearly from .22 to .10 damping per 60 Hz frame.
    const intensity = 7;
    const lerp = 0.22 - (intensity / 50) * 0.12;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      smoothWheel: true,
      lerp,
    });
    const observers = new Map(),
      effects = new Map(),
      animations = new Set();
    for (const { selector, settings } of [
      ...(entrances[page] || []),
      ...entrances.footer,
    ]) {
      const setting =
        settings[Math.min(breakpoint(), settings.length - 1)] || settings[0];
      if (!setting) continue;
      const [y, duration, delay, threshold, opacity] = setting;
      if (!observers.has(threshold))
        observers.set(
          threshold,
          new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (
                  !entry.isIntersecting ||
                  entry.intersectionRatio + 0.0001 < threshold
                )
                  continue;
                const node = entry.target;
                observers.get(threshold).unobserve(node);
                const { y, duration, delay, opacity } = effects.get(node);
                const finalOpacity = Number(getComputedStyle(node).opacity);
                const anim = node.animate(
                  [
                    { translate: "0 " + y + "px", opacity },
                    { translate: "0 0", opacity: finalOpacity },
                  ],
                  {
                    duration,
                    delay,
                    easing: "cubic-bezier(.22,.85,.25,1)",
                    fill: "backwards",
                  },
                );
                animations.add(anim);
                anim.onfinish = () => animations.delete(anim);
              }
            },
            { threshold },
          ),
        );
      document.querySelectorAll(selector).forEach((node) => {
        effects.set(node, { y, duration, delay, opacity });
        observers.get(threshold).observe(node);
      });
    }
    cleanup = () => {
      lenis.destroy();
      for (const io of observers.values()) io.disconnect();
      for (const a of animations) a.cancel();
    };
  }
  configure();
  preference.addEventListener("change", configure);
  return () => {
    cleanup();
    preference.removeEventListener("change", configure);
  };
}
