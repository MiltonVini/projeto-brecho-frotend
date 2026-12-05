import { ReactNode, useCallback } from "react"
import { AuthContext } from "../contexts/authContext"
import { api } from "../lib/axios"
import { ISignUpFormInput } from "../types/auth"

interface AuthProviderProps {
    children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
    // o erro da API é propagado para a página exibir a mensagem
    const signUp = useCallback(async (data: ISignUpFormInput) => {
        await api.post("/users", {
            name: data.name,
            email: data.email.trim(),
            password: data.password,
        })
    }, [])

    const signOut = useCallback(() => {
        localStorage.removeItem("authToken")
    }, [])

    return (
        <AuthContext.Provider value={{ signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}
