import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"
import { Layout } from "./components/layout"
import { Label } from "./components/label"
import { Modal } from "./components/modal"
import { SelectInput } from "./components/selectInput"
import { UseBag } from "./hooks/bagHooks"
import { getApiErrorMessage } from "./lib/apiErrors"

interface ICreateBagFormInput {
    client_id: string
}

export function NewBag() {
    const [showModal, setShowModal] = useState(false)
    const [hasLoadedClients, setHasLoadedClients] = useState(false)
    const [createBagError, setCreateBagError] = useState<string | null>(null)

    const { fetchAllClients, clients, handleCreateBag } = UseBag()
    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ICreateBagFormInput>({ defaultValues: { client_id: "" } })

    const clientOptions = clients.map((client) => ({
        value: client.id,
        label: client.instagram_name,
    }))

    useEffect(() => {
        const loadClients = async () => {
            try {
                await fetchAllClients()
            } catch (error) {
                setCreateBagError(getApiErrorMessage(error))
            } finally {
                setHasLoadedClients(true)
            }
        }

        loadClients()
    }, [fetchAllClients])

    const handleCreateNewBag = async (data: ICreateBagFormInput) => {
        setCreateBagError(null)

        try {
            await handleCreateBag(data.client_id)
            setShowModal(true)
            reset({ client_id: "" })
            setTimeout(() => setShowModal(false), 3000)
        } catch (error) {
            setCreateBagError(getApiErrorMessage(error))
        }
    }

    return (
        <Layout>
            <h3 className="text-2xl font-semibold mb-6">Cadastrar Sacolinha</h3>

            <div className="max-w-xl bg-white p-6 rounded-xl shadow-md">
                {hasLoadedClients && clients.length === 0 && !createBagError ? (
                    <p className="text-gray-700">
                        Nenhum cliente cadastrado. Cadastre um cliente antes de criar uma sacolinha.{" "}
                        <Link to="/clients" className="text-[#054AA4]">Cadastrar cliente</Link>
                    </p>
                ) : (
                    <form onSubmit={handleSubmit(handleCreateNewBag)} className="space-y-4">
                        <div>
                            <Label text="Cliente" inputName="client_id" />
                            <SelectInput
                                name="client_id"
                                inputId="client_id"
                                control={control}
                                options={clientOptions}
                                placeholder="Selecione ou pesquise o cliente"
                                rules={{ required: "Cliente é obrigatório" }}
                            />
                            {errors.client_id && (
                                <p className="text-red-500 text-sm mt-1">{errors.client_id.message}</p>
                            )}
                        </div>

                        {createBagError && (
                            <p role="alert" className="text-red-500 text-sm">{createBagError}</p>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-[#CFECF4] text-dark px-4 py-2 rounded-sm hover:bg-[#B0CDEE] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            Cadastrar
                        </button>
                    </form>
                )}

                <Modal
                    isOpen={showModal}
                    message="Sacolinha cadastrada com sucesso!"
                />
            </div>
        </Layout>
    )
}
