import { createContext } from "react"
import { ISignUpFormInput } from "../types/auth"

interface AuthContextType {
    signUp: (data: ISignUpFormInput) => Promise<void>
    signOut: () => void
}

export const AuthContext = createContext({} as AuthContextType)
