import axios from "axios"

const GENERIC_ERROR_MESSAGE = "Não foi possível concluir a operação. Tente novamente."

// message devolvido pela API (inglês) → texto exibido na interface
const apiErrorMessages: Record<string, string> = {
    "Email already exists": "Este e-mail já está cadastrado.",
    "Client already exists": "Já existe um cliente com este e-mail na sua loja.",
    "Client already have a active bag, can not create a new one.": "Este cliente já tem uma sacolinha ativa.",
    "Client not found": "Cliente não encontrado.",
    "Product not found": "Produto não encontrado.",
    "Bag not found": "Sacolinha não encontrada.",
    "Can not associate a product that hasnt been sold with a bag.": "Este produto ainda não foi vendido.",
    "Validation error.": "Dados inválidos. Confira os campos e tente novamente.",
    "Invalid Credentials Error": "Email ou senha inválidos.",
}

export function getApiErrorMessage(error: unknown, fallback = GENERIC_ERROR_MESSAGE) {
    const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined

    if (typeof message === "string" && message in apiErrorMessages) {
        return apiErrorMessages[message]
    }

    return fallback
}
