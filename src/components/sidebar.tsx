import { NavLink, useNavigate } from 'react-router-dom'
import styles from './styles/sidebar.module.css'
import { Bag, Tag, User, ShoppingCart, TShirt, X, SignOut, Headset, Wallet } from '@phosphor-icons/react'
import { useAuth } from '../hooks/authHooks'
import { UseBag } from '../hooks/bagHooks'

interface SidebarProps {
    isOpen: boolean
    onClose: () => void
}

const linkClassName = ({ isActive }: { isActive: boolean }) =>
    `${styles.linkItem} ${isActive ? styles.active : ''}`

// módulos planejados: aparecem no menu, mas ainda sem página
const comingSoonItems = [
    { label: 'Central de Atendimento', Icon: Headset },
    { label: 'Gestão Financeira', Icon: Wallet },
]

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
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-gray-900">
                        <Bag size={18} weight="bold" />
                    </span>
                    <h2>Projeto Brechó</h2>
                </div>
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
            <ul className={styles.nav}>
                <li>
                    <NavLink to="/bags" end className={linkClassName} onClick={onClose}>
                        <Bag size={22} /> Sacolinhas
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/sales" end className={linkClassName} onClick={onClose}>
                        <Tag size={22} /> Vendas
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/bags/new" end className={linkClassName} onClick={onClose}>
                        <ShoppingCart  size={22} /> Cadastrar Sacolinha
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/products" end className={linkClassName} onClick={onClose}>
                        <TShirt size={22} /> Cadastrar Produto
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/clients" end className={linkClassName} onClick={onClose}>
                        <User size={22} /> Cadastrar Cliente
                    </NavLink>
                </li>
                {comingSoonItems.map(({ label, Icon }) => (
                    <li key={label}>
                        <span
                            aria-disabled="true"
                            title="Em breve"
                            className={`${styles.linkItem} ${styles.disabled}`}
                        >
                            <Icon size={22} />
                            <span className={styles.soonLabel}>
                                {label}
                                <span className={styles.soonBadge}>Em breve</span>
                            </span>
                        </span>
                    </li>
                ))}
            </ul>

            <div className={styles.footer}>
                <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 text-left rounded-lg cursor-pointer hover:bg-gray-100 hover:text-gray-900"
                >
                    <SignOut size={22} /> Sair
                </button>
            </div>
        </aside>
    )
}
