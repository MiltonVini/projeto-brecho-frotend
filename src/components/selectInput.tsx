import { Controller } from "react-hook-form"
import Select from "react-select"

interface Option {
  value: string
  label: string
}

interface SelectInputProps {
  name: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: any
  options: Option[]
  placeholder?: string
  inputId?: string
  rules?: { required?: string }
}

export function SelectInput({
  name,
  control,
  options,
  placeholder,
  inputId,
  rules
}: SelectInputProps) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field }) => (
        <Select
          {...field}
          inputId={inputId}
          options={options}
          placeholder={placeholder}
          isClearable={true}
          value={options.find((opt) => opt.value === field.value) ?? null}
          onChange={(selected) => field.onChange(selected?.value || "")}
          className="w-full max-w-sm py-2 text-sm"
          // mesmo acabamento dos inputs nativos (cantos, borda e foco)
          theme={(theme) => ({
            ...theme,
            borderRadius: 8,
            colors: { ...theme.colors, primary: "#3b82f6", primary25: "#eff6ff", primary50: "#dbeafe", neutral20: "#d1d5db" },
          })}
        />
      )}
    />
  )
}
