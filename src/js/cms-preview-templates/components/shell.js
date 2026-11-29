import React from "react";
import format from "date-fns/format";

// Wraps a preview in the same outer markup as the Rewired theme's baseof.html,
// so the theme's layout styles (width, spacing, background) apply.
export const Shell = ({children}) =>
  <div className="site-shell">
    <main id="main-content">{children}</main>
  </div>;

export const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return isNaN(date) ? "" : format(date, "yyyy-MM-dd");
};

// Hugo's ReadingTime uses 213 words per minute for English.
export const wordStats = (body) => {
  const words = (body || "").trim().split(/\s+/).filter(Boolean).length;
  return {words, minutes: Math.max(1, Math.ceil(words / 213))};
};

// Same rule as the theme: named colours map to its CSS variables.
export const accentValue = (accent) => {
  const value = accent || "purple";
  return /^(#|rgb|hsl)/.test(value) ? value : `var(--${value})`;
};

export const Tags = ({tags}) =>
  (tags && tags.size > 0
    ? <section className="terms" aria-label="tags">
      <span className="terms__label">tags</span>
      <ul className="terms__list">
        {tags.map((tag, i) =>
          <li className="terms__item" key={i}><a className="terms__link" href="#">{tag}</a></li>
        )}
      </ul>
    </section>
    : null);
