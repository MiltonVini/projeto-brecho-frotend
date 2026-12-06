interface OptionProps {
    label: string
    value: string
}

interface RadioButtonInputProps {
    name: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: any
    options: OptionProps[]
  }
  
  export function RadioButtonInput({ name, register, options }: RadioButtonInputProps) {
    return (
        <div className="flex gap-6 pt-1">
          {options.map((option) => (
            <label key={option.value} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                value={option.value}
                {...register(name)}
                className="h-4 w-4 accent-blue-600"
              />
              {option.label}
            </label>
          ))}
        </div>
    )
  }
  