import { useForm } from "react-hook-form";
import { useState } from "react";
import { api } from "./lib/axios";
import { getApiErrorMessage } from "./lib/apiErrors";
import { UseBag } from "./hooks/bagHooks";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "./components/button"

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
        setAuthError(getApiErrorMessage(error, "Email ou senha inválidos."))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight text-center mb-6 text-gray-900">Projeto Brechó</h2>

        {signedUpEmail && (
          <p className="bg-[#DFF3E7] text-green-800 border border-[#84D19B] rounded-lg p-3 text-sm mb-5">
            Conta criada. Entre com seu e-mail e senha.
          </p>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              id="email"
              type="email"
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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

          <Button type="submit" className="w-full">
            Entrar
          </Button>
        </form>

        <p className="text-sm text-center mt-6">
          <Link to="/signup" className="font-medium text-link hover:underline">Criar conta</Link>
        </p>
      </div>
    </div>
  )
}
