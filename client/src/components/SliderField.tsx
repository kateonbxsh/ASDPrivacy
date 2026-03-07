interface SliderFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

export function SliderField(props: SliderFieldProps) {
  return (
    <label>
      <div className="slider-row">
        <span>{props.label}</span>
        <strong>{props.value}</strong>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={props.value}
        onChange={(event) => props.onChange(Number(event.target.value))}
      />
    </label>
  );
}
