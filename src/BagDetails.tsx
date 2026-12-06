import { useParams } from "react-router-dom";
import { Layout } from "./components/layout";
import { UseBag } from "./hooks/bagHooks";
import { useEffect, useState } from "react";
import { differenceInCalendarDays, format } from "date-fns";
import { Toast } from "./components/toast";
import { useEmail } from "./hooks/emailHooks";
import { Label } from "./components/label";
import { TShirt } from "@phosphor-icons/react";
import { getApiErrorMessage } from "./lib/apiErrors";
import { Button } from "./components/button";
import { StatusBadge } from "./components/statusBadge";

export function BagDetails() {
    const { fecthBagDetails, bagDetails, fecthClientInfo, client, fecthSalesByBag, bagSales, updateDeliveredBag, showToast } = UseBag()
    const { handleEmailSubmit, emailMessage, setShowTrackingInput, showTrackingInput, setTrackingCode, trackingCode, showToastTrackingCode } = useEmail()

    const { id } = useParams<{id: string}>()
    const clientInstagramName = client ? client.instagram_name : '' 
    const message = emailMessage(clientInstagramName, trackingCode)

    const [bagDetailsError, setBagDetailsError] = useState<string | null>(null)

    useEffect(() => {
        if (!id) return

        const loadBagDetails = async () => {
            setBagDetailsError(null)

            try {
                await fecthBagDetails(id)
            } catch (error) {
                setBagDetailsError(getApiErrorMessage(error))
            }
        }

        loadBagDetails()
    }, [id, fecthBagDetails])

    useEffect(() => {
        if (bagDetails) {
            fecthClientInfo(bagDetails.client_id)
        }
    }, [bagDetails, fecthClientInfo])

    useEffect(() => {
        if (bagDetails) {
            fecthSalesByBag(bagDetails.id)
        }
    }, [bagDetails, fecthSalesByBag])


    return (
        <Layout>
            {bagDetailsError && (
                <p role="alert" className="text-red-500">{bagDetailsError}</p>
            )}

            {bagDetails && (
                            <div>
                            <h3 className="text-2xl font-semibold tracking-tight text-gray-900 mb-6">{`Sacolinha ${client?.instagram_name}`}</h3>
            
                            <div className="w-full xl:w-5/6 p-4 md:p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
                                <div className="flex flex-wrap gap-2 items-center">
                                    <p className="text-sm font-medium text-gray-500">Situação</p>
                                    <StatusBadge isDelivered={bagDetails.is_delivered} className="md:text-base" />
                                </div>

                                <div className="flex flex-col xl:flex-row gap-4 xl:gap-12 mt-6 xl:ml-12">
                                    <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-6 xl:gap-12">
                                        <div className="flex flex-col items-center justify-center text-center bg-gray-50 border border-gray-200 rounded-xl p-3 sm:p-4 sm:w-48">
                                            <p className="text-gray-500 text-sm">Total em Vendas</p>
                                            <p className="text-lg sm:text-xl font-semibold text-gray-900">{`R$ ${bagDetails.total_amount}`}</p>
                                        </div>

                                        <div className="flex flex-col items-center justify-center text-center bg-gray-50 border border-gray-200 rounded-xl p-3 sm:p-4 sm:w-48">
                                            <p className="text-gray-500 text-sm">Sacolinha Ativa desde</p>
                                            <p className="text-lg sm:text-xl font-semibold text-gray-900">{format(new Date(bagDetails.created_at), 'dd/MM/yyyy')}</p>
                                            <p className="text-sm text-gray-500">{differenceInCalendarDays(new Date(), new Date(bagDetails.created_at))} Dias</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-stretch w-full sm:max-w-xs xl:w-60 xl:shrink-0 xl:ml-auto">
                                        <Button variant="success" className="my-1 w-full" onClick={() => id && updateDeliveredBag(id)}>
                                            Marcar como Entregue
                                        </Button>

                                        <Button variant="secondary" className="my-1 w-full">
                                            Adicionar Venda
                                        </Button>

                                        <Button variant="secondary" className="my-1 w-full" onClick={() => setShowTrackingInput(!showTrackingInput)}>
                                            Inserir Rastreamento
                                        </Button>

                                        {
                                            showTrackingInput && (
                                                <div className="mt-3 p-4 border border-gray-200 rounded-xl bg-gray-50 w-full max-w-md">
                                                    <Label 
                                                        text="Código de Rastreio"
                                                        inputName="tracking_code"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={trackingCode}
                                                        onChange={(e) => setTrackingCode(e.target.value)}
                                                        className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                                                        placeholder="EX: NX123456789BR"       
                                                    >
                                                    </input>
                                                    <Button variant="success" className="mt-3 w-full" onClick={() => client && handleEmailSubmit({to: client.email, message: message})}>
                                                        Enviar Rastreio
                                                    </Button>
                                                </div>
                                            )
                                        }

                                    </div>
                                </div>

                                <div>
                                <p className="text-base font-semibold text-gray-900 mt-8 mb-3">Produtos</p>
                                <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
                                            <ul>

                                                {
                                                    bagSales?.map((sale) => (
                                                        <li 
                                                        key={sale.product.id}
                                                        className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                            <TShirt size={28} className="text-blue-500 shrink-0" />
                                                            <span className="text-gray-700 font-medium truncate">{sale.product.description}</span>
                                                            </div>

                                                            <span className="text-gray-900 font-semibold whitespace-nowrap">{`R$ ${sale.product.price}`}</span>
                                                        </li>

                                                    ))
                                                }
                                            </ul>
                                    </div>
                                </div>

                                <Toast 
                                    isOpen={showToast}
                                    message="Sacolinha marcada como entregue com sucesso!"
                                />

                                <Toast 
                                    isOpen={showToastTrackingCode}
                                    message="Código de rastreio enviado com sucesso!"
                                />

                            </div>
                        </div>
            )}
        </Layout>
    )
}
