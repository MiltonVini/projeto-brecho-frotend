import { Link, useNavigate } from 'react-router-dom'
import styles from './styles/sidebar.module.css'
import { Bag, Tag, User, ShoppingCart, TShirt, X, SignOut } from '@phosphor-icons/react'
import { useAuth } from '../hooks/authHooks'
import { UseBag } from '../hooks/bagHooks'

interface SidebarProps {
    isOpen: boolean
    onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
    const { signOut } = useAuth()
    const { resetBagState } = UseBag()
    const navigate = useNavigate()

    const handleSignOut = () => {
        signOut()
        resetBagState()
        onClose()
        navigate('/')
    }

    return (
        <aside id="sidebar" className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}>
            <div className="flex items-center justify-between">
                <h2>Projeto Brechó</h2>
                <button
                    type="button"
                    aria-label="Fechar menu"
                    onClick={onClose}
                    className="p-1 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 lg:hidden"
                >
                    <X size={22} />
                </button>
            </div>
            <hr />
            <ul>
                <li>
                    <Link to="/bags" className={styles.linkItem} onClick={onClose}>
                        <Bag size={22} /> Sacolinhas
                    </Link>
                </li>
                <li>
                    <Link to="/sales" className={styles.linkItem} onClick={onClose}>
                        <Tag size={22} /> Vendas
                    </Link>
                </li>
                <li>
                    <Link to="/bags/new" className={styles.linkItem} onClick={onClose}>
                        <ShoppingCart  size={22} /> Cadastrar Sacolinha
                    </Link>
                </li>
                <li>
                    <Link to="/products" className={styles.linkItem} onClick={onClose}>
                        <TShirt size={22} /> Cadastrar Produto
                    </Link>
                </li>
                <li>
                    <Link to="/clients" className={styles.linkItem} onClick={onClose}>
                        <User size={22} /> Cadastrar Cliente
                    </Link>
                </li>
                <li>
                    <button
                        type="button"
                        onClick={handleSignOut}
                        className="flex w-full items-center gap-2 p-[10px] text-base text-left rounded-md cursor-pointer hover:bg-gray-100"
                    >
                        <SignOut size={22} /> Sair
                    </button>
                </li>
            </ul>
        </aside>
    )
}
