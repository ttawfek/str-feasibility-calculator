import type { ReactNode } from "react";

function Highlight({ labels, active }: { labels: readonly string[]; active: number }) {
  const part = 100 / labels.length;
  return (
    <div
      className="seg-active"
      aria-hidden
      style={{ clipPath: `inset(0 ${100 - (active + 1) * part}% 0 ${active * part}% round 6px)` }}
    >
      {labels.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  );
}

export function Choice<T extends string>(props: {
  name: string;
  legend: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  const { name, legend, value, options, onChange } = props;
  return (
    <div className="border-t border-line pt-3 pb-3.5">
      <p id={`${name}-legend`} className="mb-2">
        {legend}
      </p>
      <div className="seg" role="radiogroup" aria-labelledby={`${name}-legend`}>
        {options.map(([v, label]) => (
          <label key={v} className="press">
            <input
              type="radio"
              className="pointer-events-none absolute opacity-0"
              name={name}
              value={v}
              checked={v === value}
              onChange={() => onChange(v)}
            />
            {label}
          </label>
        ))}
        <Highlight labels={options.map((o) => o[1])} active={options.findIndex((o) => o[0] === value)} />
      </div>
    </div>
  );
}

export function Tabs(props: {
  id: string;
  label: string;
  tabs: readonly string[];
  active: number;
  onChange: (i: number) => void;
  className?: string;
  children: ReactNode;
}) {
  const { id, label, tabs, active, onChange, className = "", children } = props;
  return (
    <>
      <div className={`seg ${className}`} role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            className="press"
            onClick={() => onChange(i)}
            onKeyDown={(e) => {
              const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!by) return;
              e.preventDefault();
              const next = (i + by + tabs.length) % tabs.length;
              onChange(next);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }}
          >
            {t}
          </button>
        ))}
        <Highlight labels={tabs} active={active} />
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>
        {children}
      </div>
    </>
  );
}
