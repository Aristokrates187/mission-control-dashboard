interface TopicInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function TopicInput({ value, onChange, disabled }: TopicInputProps) {
  return (
    <label className="block">
      <span className="mb-3 block font-display text-2xl sm:text-3xl">
        Hvad skal din podcast handle om?
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        rows={5}
        placeholder="Skriv et emne, et spørgsmål eller indsæt en tekst du vil forvandle til en podcast…"
        className="w-full resize-none rounded-organic border border-ink/10 bg-white/80 p-6 text-base leading-relaxed text-ink placeholder:text-ink/40 shadow-soft outline-none transition focus:border-olive/60 focus:bg-white disabled:opacity-60"
      />
    </label>
  );
}
