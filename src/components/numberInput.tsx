import { UseFormRegister } from "react-hook-form"

interface NumberInputProps {
    name: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: UseFormRegister<any>
}

export function NumberInput({name, register}: NumberInputProps) {
    return (
        <input
        type="number"
        step={"0.01"}
        min={"0"}
        id={name}
        {...register(name, {
            valueAsNumber: true
        })}
        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
      />
    )
}