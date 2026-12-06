import { useForm } from "react-hook-form";
import { Layout } from "./components/layout";
import { UseBag } from "./hooks/bagHooks";
import { useState } from "react";
import { Modal } from "./components/modal";
import { getApiErrorMessage } from "./lib/apiErrors";
import { Button } from "./components/button"

interface IClientFormInput {
    name: string
    instagram_user: string
    email: string
}

export function Clients() {
    const [showModal, setShowModal] = useState(false)
    const [registerClientError, setRegisterClientError] = useState<string | null>(null)
    const { handleSubmit, register, reset } = useForm<IClientFormInput>()
    const { onRegisterClientFormSubmit } = UseBag()

    const handleRegisterClient = async (data: IClientFormInput) => {

      setRegisterClientError(null)

      try {
        await onRegisterClientFormSubmit(data)
        setShowModal(true)
        reset()
      } catch (error) {
        setRegisterClientError(getApiErrorMessage(error))
      } finally {
        setTimeout(() => {
          setShowModal(false)
        }, 3000);
      }
    }

    return (
        <Layout>
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-gray-900 mb-6">Cadastrar Cliente</h3>
      
            <div className="max-w-xl bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm">
              <form onSubmit={handleSubmit(handleRegisterClient)} className="space-y-4">
                
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Nome
                  </label>
                  <input
                    type="text"
                    id="name"
                    {...register("name")}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
      
                <div>
                  <label htmlFor="instagram_user" className="block text-sm font-medium text-gray-700 mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    id="instagram_user"
                    {...register("instagram_user")}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
      
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    {...register("email")}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
      
                {registerClientError && (
                  <p role="alert" className="text-red-500 text-sm">{registerClientError}</p>
                )}

                <Button type="submit">
                    Cadastrar
                </Button>
              </form>

              <Modal 
                isOpen={showModal}
                message="Cliente cadastrado com sucesso!"
              />

            </div>
          </div>
        </Layout>
      )
      

}