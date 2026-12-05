import { useForm } from "react-hook-form"
import { useState } from "react"
import axios from "axios"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "./hooks/authHooks"
import { getApiErrorMessage } from "./lib/apiErrors"

interface ISignUpPageFormInput {
  name: string
  email: string
  password: string
  password_confirmation: string
}

const inputClassName = "w-full p-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
const labelClassName = "block text-sm font-medium text-gray-700 mb-1"

export function SignUp() {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ISignUpPageFormInput>()

  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [signUpError, setSignUpError] = useState<string | null>(null)

  const handleSignUp = async (data: ISignUpPageFormInput) => {
    setSignUpError(null)

    try {
      await signUp({ name: data.name, email: data.email, password: data.password })

      navigate("/", { state: { signedUpEmail: data.email.trim() } })
    } catch (error) {
      // qualquer 400 é dado inválido, mesmo quando o Fastify responde com a própria mensagem
      if (axios.isAxiosError(error) && error.response?.status === 400) {
        setSignUpError("Dados inválidos. Confira os campos e tente novamente.")
        return
      }

      setSignUpError(getApiErrorMessage(error, "Não foi possível criar a conta. Tente novamente."))
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Criar conta</h2>

        <form onSubmit={handleSubmit(handleSignUp)} noValidate className="space-y-5">
          <div>
            <label htmlFor="name" className={labelClassName}>Nome</label>
            <input
              id="name"
              type="text"
              className={inputClassName}
              {...register("name", { required: "Nome é obrigatório" })}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className={labelClassName}>Email</label>
            <input
              id="email"
              type="email"
              className={inputClassName}
              {...register("email", {
                required: "Email é obrigatório",
                pattern: { value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/, message: "Email inválido" },
              })}
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className={labelClassName}>Senha</label>
            <input
              id="password"
              type="password"
              className={inputClassName}
              {...register("password", {
                required: "Senha é obrigatória",
                minLength: { value: 6, message: "A senha deve ter pelo menos 6 caracteres" },
              })}
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="password_confirmation" className={labelClassName}>Confirmar senha</label>
            <input
              id="password_confirmation"
              type="password"
              className={inputClassName}
              {...register("password_confirmation", {
                validate: (value) => value === getValues("password") || "As senhas não conferem",
              })}
            />
            {errors.password_confirmation && (
              <p className="text-red-500 text-sm mt-1">{errors.password_confirmation.message}</p>
            )}
          </div>

          {signUpError && (
            <p role="alert" className="text-red-500 text-sm">{signUpError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#CFECF4] text-dark px-4 py-2 rounded-sm hover:bg-[#B0CDEE] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Criar conta
          </button>
        </form>

        <p className="text-sm text-center mt-6">
          <Link to="/" className="text-[#054AA4]">Já tenho conta</Link>
        </p>
      </div>
    </div>
  )
}
