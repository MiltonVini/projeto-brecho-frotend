import { useForm } from "react-hook-form"
import { useState } from "react"
import axios from "axios"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "./hooks/authHooks"
import { getApiErrorMessage } from "./lib/apiErrors"
import { Button } from "./components/button"

interface ISignUpPageFormInput {
  name: string
  email: string
  password: string
  password_confirmation: string
}

const inputClassName = "w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-center mb-6 text-gray-900">Criar conta</h2>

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

          <Button type="submit" disabled={isSubmitting} className="w-full">
            Criar conta
          </Button>
        </form>

        <p className="text-sm text-center mt-6">
          <Link to="/" className="font-medium text-link hover:underline">Já tenho conta</Link>
        </p>
      </div>
    </div>
  )
}
