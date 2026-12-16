'use client';

export default function Quantity({ value, min = 1, max = 20, onChange, label = 'Quantity', id }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button
        type="button"
        className="qty-btn"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        −
      </button>
      <input
        id={id}
        className="qty-input"
        type="text"
        inputMode="numeric"
        value={value}
        aria-label={label}
        onChange={(event) => {
          const next = parseInt(event.target.value.replace(/[^\d]/g, ''), 10);
          if (Number.isNaN(next)) onChange(min);
          else onChange(Math.max(min, Math.min(max, next)));
        }}
      />
      <button
        type="button"
        className="qty-btn"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        +
      </button>
    </div>
  );
}
