import { UseFormRegister } from "react-hook-form"

interface TextInputProps {
    name: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: UseFormRegister<any>
}

export function TextInput({name, register}: TextInputProps) {
    return (
        <input
        type="text"
        id={name}
        {...register(name)}
        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
      />
    )
}