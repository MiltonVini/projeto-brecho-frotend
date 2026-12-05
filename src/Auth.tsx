import { useForm } from "react-hook-form";
import { useState } from "react";
import axios from "axios";
import { api } from "./lib/axios";
import { UseBag } from "./hooks/bagHooks";
import { Link, useLocation, useNavigate } from "react-router-dom";

type LoginFormData = {
  email: string;
  password: string;
};

export function Auth() {
  const location = useLocation()
  const signedUpEmail: string | undefined = location.state?.signedUpEmail

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ defaultValues: { email: signedUpEmail ?? "" } })

  const navigate = useNavigate()
  const { setShouldRefreshBags } = UseBag()
  const [authError, setAuthError] = useState<string | null>(null)

  const onSubmit = async (data: LoginFormData) => {
    setAuthError(null)

    try {
        const response = await api.post('/authenticate', data)

        const authToken = response.data.authToken

        if (!authToken) {
            setAuthError("Nao foi possivel entrar. Tente novamente.")
            return
        }

        localStorage.setItem('authToken', authToken)
        // a lista é carregada com o token da conta que acabou de entrar
        setShouldRefreshBags(true)
        navigate('/bags')
    } catch (error) {
        const message = axios.isAxiosError(error)
            ? error.response?.data?.message
            : undefined

        setAuthError(message ?? "Email ou senha invalidos.")
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Unusal Shop</h2>

        {signedUpEmail && (
          <p className="bg-[#DFF3E7] text-green-800 border border-[#84D19B] rounded-sm p-2 text-sm mb-5">
            Conta criada. Entre com seu e-mail e senha.
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              id="email"
              type="email"
              className="w-full p-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              {...register("email", { required: "Email é obrigatório" })}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
            <input
              id="password"
              type="password"
              className="w-full p-2 border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              {...register("password", {
                required: "Senha é obrigatória",
                minLength: {
                  value: 6,
                  message: "A senha deve ter pelo menos 6 caracteres",
                },
              })}
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          {authError && (
            <p role="alert" className="text-red-500 text-sm">{authError}</p>
          )}

          <button
            type="submit"
            className="w-full bg-[#CFECF4] text-dark px-4 py-2 rounded-sm hover:bg-[#B0CDEE] transition-colors"
          >
            Entrar
          </button>
        </form>

        <p className="text-sm text-center mt-6">
          <Link to="/signup" className="text-[#054AA4]">Criar conta</Link>
        </p>
      </div>
    </div>
  )
}
