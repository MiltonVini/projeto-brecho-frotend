import { useForm } from "react-hook-form";
import { Label } from "./components/label";
import { NumberInput } from "./components/numberInput";
import { RadioButtonInput } from "./components/radioButtonInput";
import { TextInput } from "./components/textInput";
import { UseBag } from "./hooks/bagHooks";
import { ICreateProductFormInput } from "./providers/bagProvider";
import { useState } from "react";
import { Modal } from "./components/modal";
import { Layout } from "./components/layout";
import { getApiErrorMessage } from "./lib/apiErrors";
import { Button } from "./components/button"

export function Products() {
    const [showModal, setShowModal] = useState(false)
    const [createProductError, setCreateProductError] = useState<string | null>(null)
    const { register, handleSubmit, reset } = useForm<ICreateProductFormInput>()
    const { onCreateProductFormSubmit } = UseBag()

    const handleCreateProduct = async (data: ICreateProductFormInput) => {
        setCreateProductError(null)

        try {
            await onCreateProductFormSubmit(data)
            setShowModal(true)
            reset()
        } catch (error) {
            setCreateProductError(getApiErrorMessage(error))
        } finally {
            setTimeout(() => {
                setShowModal(false)
            }, 3000)
        }

    }

    return (
        <Layout>
            <div>
                <h3 className="text-2xl font-semibold tracking-tight text-gray-900 mb-6">Cadastrar Produto</h3>

                <div className="max-w-xl bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm">
                    <form onSubmit={handleSubmit(handleCreateProduct)} className="space-y-4">
                        <div>
                            <Label 
                                text="Descrição do Produto"
                                inputName="description"
                            />
                            <TextInput 
                                name="description"
                                register={register} 
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label 
                                    text="Preço do Produto"
                                    inputName="price"
                                />
                                <NumberInput 
                                    name="price"
                                    register={register}
                                />
                            </div>

                            <div>
                                <Label 
                                    text="Custo do Produto"
                                    inputName="cost"
                                />
                                <NumberInput 
                                    name="cost"
                                    register={register} 
                                />
                            </div>
                        </div>

                        <div>
                            <Label 
                                text="Tipo de Estoque"
                                inputName="stock_type"
                            />
                            <RadioButtonInput 
                                name="stock_type"
                                options={[
                                    {label: "Único", value: "single"},
                                    {label: "Múltiplo", value: "multiple"}
                                ]}
                                register={register}
                            />
                        </div>

                        {createProductError && (
                            <p role="alert" className="text-red-500 text-sm">{createProductError}</p>
                        )}

                        <Button type="submit">
                            Cadastrar
                        </Button>
                    </form>

                    <Modal 
                        isOpen = {showModal}
                        message="Produto cadastrado com sucesso!"
                    />


                </div>

            </div>
        </Layout>
      )
}