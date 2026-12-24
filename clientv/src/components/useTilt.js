import { useEffect } from "react";

const CARDS =
  ".stat-card, .wisdom-card, .feature-card, .chapter-card, .quick-card, .dashboard-stat-card, .profile-action-card, .auth-card";

// Tilts the card under the mouse toward the pointer.
export default function useTilt() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    let active;

    const reset = () => {
      active?.style.removeProperty("--rx");
      active?.style.removeProperty("--ry");
      active = null;
    };

    const move = (event) => {
      const card = event.target.closest?.(CARDS);
      if (card !== active) reset();
      if (!card) return;
      active = card;
      card.dataset.tilt = "";
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      reset();
    };
  }, []);
}
