type OptionItem = {
  code: string;
  name: string;
};

type SelectWilayahProps = {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  options: OptionItem[];
  loading?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function SelectWilayah({
  id,
  label,
  placeholder,
  value,
  options,
  loading = false,
  disabled = false,
  onChange,
}: SelectWilayahProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled || loading}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-300 bg-white p-2 text-sm disabled:bg-gray-100"
      >
        <option value="">{loading ? "Loading..." : placeholder}</option>
        {options.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}
