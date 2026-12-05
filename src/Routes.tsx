import { Route, BrowserRouter as Router, Routes } from "react-router-dom"
import { BagDetails } from "./BagDetails"
import App from "./App"
import { Sales } from "./Sales"
import { Clients } from "./Clients"
import { Products } from "./Products"
import { Auth } from "./Auth"
import { SignUp } from "./SignUp"
import { NewBag } from "./NewBag"
import { ProtectedRoute } from "./components/protectedRoute"

// exportada sem o Router para que o teste monte a tabela real em memoria
export const AppRoutesTable = () => {
    return (
        <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/bags" element={<ProtectedRoute><App /></ProtectedRoute>} />
            <Route path="/bags/new" element={<ProtectedRoute><NewBag /></ProtectedRoute>} />
            <Route path="/bag/:id" element={<ProtectedRoute><BagDetails /></ProtectedRoute>} />
            <Route path="/sales" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
            <Route path="/clients" element={<ProtectedRoute><Clients/></ProtectedRoute>} />
            <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
        </Routes>
    )
}

export const AppRoutes = () => {
    return (
        <Router>
            <AppRoutesTable />
        </Router>
    )
}
