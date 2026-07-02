import React, { useMemo, useState } from "react";
import { DATA } from "./data.js";

const AS_OF = "July 2026";

/* ---------- number formatting ---------- */
function fmtNumber(fmt, v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  const neg = v < 0;
  const a = Math.abs(v);
  let s;
  if (fmt === "usd") {
    s = Math.round(a).toLocaleString("en-US");
  } else if (fmt === "usdbn") {
    s = a.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  } else if (fmt === "pop") {
    s = a >= 100
      ? Math.round(a).toLocaleString("en-US")
      : a.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  } else {
    // pct, ratio
    s = a.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  return (neg ? "\u2212" : "") + s;
}

/* ---------- per-metric scaling for the data bars ---------- */
function useScales(metrics) {
  return useMemo(
    () =>
      metrics.map((m) => {
        const nums = Object.values(m.values).filter((x) => x !== null);
        const absMax = Math.max(...nums.map((x) => Math.abs(x)), 1e-9);
        const posMin = Math.min(...nums.filter((x) => x > 0), Infinity);
        const posMax = Math.max(...nums.filter((x) => x > 0), 1e-9);
        return { absMax, logMin: Math.log(posMin), logMax: Math.log(posMax) };
      }),
    [metrics]
  );
}

function barFill(m, scale, v) {
  if (v === null) return { w: 0, tone: null };
  let w;
  if (m.skew && v > 0) {
    const t = (Math.log(v) - scale.logMin) / (scale.logMax - scale.logMin || 1);
    w = 0.12 + 0.88 * Math.max(0, Math.min(1, t)); // keep small values visible
  } else {
    w = Math.min(1, Math.abs(v) / scale.absMax);
  }
  let tone = m.tone;
  if (m.tone === "signed") tone = v >= 0 ? "pos" : "neg";
  return { w: Math.max(0, w) * 100, tone };
}

export default function App() {
  const { regions, metrics } = DATA;
  const scales = useScales(metrics);
  const [showBars, setShowBars] = useState(true);

  const rows = [];
  regions.forEach((r) => {
    rows.push({ type: "band", name: r.name });
    r.countries.forEach((c) => rows.push({ type: "country", name: c, region: r.name }));
  });

  const totalCountries = regions.reduce((n, r) => n + r.countries.length, 0);

  return (
    <div className="page">
      <header className="masthead">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">◆</span>
          <span className="brand-word">MACROSCOPE</span>
        </div>
        <h1>EM Fundamentals Matrix</h1>
        <p className="lede">
          One screen, {totalCountries} emerging &amp; frontier markets, 22 indicators.
          Growth, prices, fiscal accounts and reserve-adequacy metrics for 2026, arranged
          so you can scan a country&apos;s whole macro profile — or compare a single line
          across the board — at a glance.
        </p>
        <div className="meta-row">
          <span className="pill">Data as of {AS_OF}</span>
          <span className="dot">·</span>
          <span>2026 estimates unless noted</span>
          <span className="dot">·</span>
          <span>Values, not rankings</span>
        </div>
      </header>

      <section className="controls" aria-label="Legend and controls">
        <div className="legend">
          <span className="legend-title">Bars</span>
          <span className="key"><i className="sw good" />Level / strength</span>
          <span className="key"><i className="sw warn" />Rate / price</span>
          <span className="key"><i className="sw bad" />Burden / outflow</span>
          <span className="key"><i className="sw pos" />Surplus</span>
          <span className="key"><i className="sw neg" />Deficit</span>
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={showBars}
            onChange={(e) => setShowBars(e.target.checked)}
          />
          <span>Data bars</span>
        </label>
      </section>

      <div className="scroll-hint">Scroll horizontally to see every indicator →</div>

      <div className={"table-wrap" + (showBars ? "" : " no-bars")}>
        <table className="matrix">
          <thead>
            <tr>
              <th className="corner sticky-x">
                <span className="corner-label">Country</span>
                <span className="corner-sub">{totalCountries} markets</span>
              </th>
              {metrics.map((m, i) => (
                <th key={i} className="mhead">
                  <span className="mlabel">{m.label}</span>
                  <span className="munit">
                    {m.unit} · {m.freq}
                  </span>
                  <span className="msrc">{m.source}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => {
              if (row.type === "band") {
                return (
                  <tr key={ri} className="band">
                    <th className="sticky-x band-name">{row.name}</th>
                    <td colSpan={metrics.length} />
                  </tr>
                );
              }
              return (
                <tr key={ri} className="crow">
                  <th className="sticky-x cname">{row.name}</th>
                  {metrics.map((m, mi) => {
                    const v = m.values[row.name];
                    const { w, tone } = barFill(m, scales[mi], v);
                    return (
                      <td key={mi} className={"cell" + (v === null ? " na" : "")}>
                        {v !== null && (
                          <span
                            className={"bar " + tone}
                            style={{ width: w + "%" }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="val">{fmtNumber(m.fmt, v)}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="foot">
        <p className="sources">
          <strong>Sources.</strong> IMF World Economic Outlook &amp; Fiscal Monitor
          (April 2026); IMF Assessing Reserve Adequacy (ARA); World Bank; national
          statistical offices and central banks. Regional groupings follow standard
          EM-strategy convention (ASIA, CEEMEA, CIS, MENA, SSA, LATAM).
        </p>
        <p className="disclaimer">
          Some fiscal-detail lines (revenue, expenditure, primary balance, gross
          financing needs) and reserve-adequacy ratios are staff estimates and rounded
          to a single value; euro-area members and reserve-pooling blocs (WAEMU) show
          &ldquo;—&rdquo; where a standalone figure does not apply. For decisions, verify
          against the primary source. Not investment advice.
        </p>
        <p className="colophon">
          <span className="brand-word small">MACROSCOPE</span>
          <span className="dot">·</span> Emerging-markets fundamentals, one screen
          <span className="dot">·</span> Built with Vite + React
        </p>
      </footer>
    </div>
  );
}
