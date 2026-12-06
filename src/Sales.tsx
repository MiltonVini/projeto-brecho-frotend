import { useForm } from "react-hook-form"
import { Layout } from "./components/layout"
import { UseBag } from "./hooks/bagHooks"
import { useEffect, useState } from "react"
import { SelectInput } from "./components/selectInput"
import { ProductCatalog } from "./components/productCatalog"
import { Modal } from "./components/modal"
import { getApiErrorMessage } from "./lib/apiErrors"
import { Button } from "./components/button"

interface IInsertSalesFormInput {
    client_id: string
    product_id: string[]
    bag_id: string
}

export function Sales() {
    const [showModal, setShowModal] = useState(false)
    const [salesError, setSalesError] = useState<string | null>(null)
    const { handleSubmit, register, control, watch, setValue, reset } = useForm<IInsertSalesFormInput>()
    const { fetchAllClients, clients, fetchAllProducts, fetchClientActiveBag, clientActiveBag, insertSalesFormSubmit, handleCreateBag } = UseBag()
    const selectedClientId = watch("client_id")

    const clientOptions = clients.map((client) => ({
        value: client.id,
        label: client.instagram_name,
      }))

    const handleInsertSales = async (data: IInsertSalesFormInput) => {
        setSalesError(null)

        try {
            await insertSalesFormSubmit(data)
            setShowModal(true)
        } catch (error) {
            setSalesError(getApiErrorMessage(error))
        } finally {
            setTimeout(() => {
                setShowModal(false)
                reset()
            }, 3000)
        }
    }

    const handleCreateClientBag = async (clientId: string) => {
        setSalesError(null)

        try {
            await handleCreateBag(clientId)
        } catch (error) {
            setSalesError(getApiErrorMessage(error))
        }
    }

    useEffect(() => {
        fetchAllClients()
        fetchAllProducts()
    }, [fetchAllClients, fetchAllProducts])

    useEffect(() => {
        // o erro era do cliente anterior
        setSalesError(null)

        if (selectedClientId) {
            setValue("bag_id", "")

            fetchClientActiveBag(selectedClientId)
        }
    }, [selectedClientId, fetchClientActiveBag, setValue])

    useEffect(() => {
        if (clientActiveBag) {
            setValue("bag_id", clientActiveBag.id)
        }
    }, [clientActiveBag, setValue])
    

    return (
        <Layout>
            <div>
                <h3 className="text-2xl font-semibold tracking-tight text-gray-900 mb-6">Inserir uma Venda</h3>

                <div className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm">
                    <form onSubmit={handleSubmit(handleInsertSales)}>
                        <label htmlFor="client_id" className="block text-sm font-medium text-gray-700 mb-1">
                            Cliente
                        </label>

                        <SelectInput 
                            name="client_id"
                            inputId="client_id"
                            control={control}
                            options={clientOptions}
                            placeholder="Selecione ou pesquise o cliente"
                        />

                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Produtos
                        </label>

                        <ProductCatalog 
                            name="product_id"
                            control={control}
                        />

                        {
                            selectedClientId && (
                                <div className="my-2">
                                <label htmlFor="bag_id" className="block text-sm font-medium text-gray-700 mb-1">
                                    Sacolinha
                                </label>
        
                                {
                                    clientActiveBag ? (
                                        <>
                                            <input
                                                type="hidden"
                                                id="bag_id"
                                                {...register("bag_id")}
                                            />
        
                                        <div className="border border-green-200 bg-green-50 p-4 rounded-lg mb-4">
                                            <p className="text-sm text-green-800 font-medium">
                                                Este cliente já possui uma sacolinha ativa.
                                            </p>
                                        </div>
        
        
                                        </>
        
                                    ) : (
                                        <div className="border border-blue-200 bg-blue-50 p-4 rounded-lg mb-4">
                                            <p className="text-sm text-blue-700 font-medium mb-1">
                                                Cliente não possui uma sacolinha ativa.
                                            </p>
                                            <p className="text-sm text-blue-600 mb-3">
                                                Clique no botão abaixo para criar uma nova sacolinha.
                                            </p>
                                            <Button
                                                variant="secondary"
                                                onClick={() => handleCreateClientBag(selectedClientId)}
                                            >
                                                Criar Sacolinha
                                            </Button>
                                        </div>     
                                    )
                                }
                            </div>
                            )
                        }


                        {salesError && (
                            <p role="alert" className="my-2 text-red-500 text-sm">{salesError}</p>
                        )}

                        <Button type="submit" className="mt-2">
                            Inserir
                        </Button>
                    </form>

                    <Modal 
                        isOpen={showModal}
                        message="Venda inserida com sucesso!"
                    />

                </div>

            </div>
        </Layout>
    )
}