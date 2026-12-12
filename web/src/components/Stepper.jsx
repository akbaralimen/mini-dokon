// Miqdorni o‘zgartirish: [−] 3 [+]
export default function Stepper({ value, min = 1, max = Infinity, onChange, label, disabled, unit }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label="Bittaga kamaytirish">
        −
      </button>
      <output aria-live="polite">
        {value}
        {unit && <small className="stepper-unit">{unit}</small>}
      </output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Bittaga ko‘paytirish">
        +
      </button>
    </div>
  );
}
