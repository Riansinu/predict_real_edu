type Props = {
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export default function ConfidenceSlider({ value, disabled, onChange }: Props) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="small-label">Confidence</span>
        <span className="font-mono text-cyan">{value}%</span>
      </div>
      <input
        disabled={disabled}
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-cyan"
        type="range"
      />
    </div>
  );
}
