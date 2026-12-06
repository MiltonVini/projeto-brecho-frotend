import { MagnifyingGlass } from "@phosphor-icons/react"
import { UseBag } from "../hooks/bagHooks"
import { GetBagsParams } from "../providers/bagProvider"

export function BagsFilters() {
    const { setFilters, filters, setSearchTerm, searchTerm } = UseBag()

    const handleFilterButtonClick = (params: GetBagsParams) => {
      setFilters((prev) => {
        if (prev.is_delivered === params.is_delivered) {
          return {}
        }
        return {
          ...prev,
          ...params,
        }
      })
    }

    return (
        <div className="mb-4 flex flex-wrap gap-2 md:gap-3 items-center">
        <span className="text-sm font-medium text-gray-500">Filtros</span>
        <button
            className={`
              px-3 py-1.5 text-sm whitespace-nowrap font-medium rounded-full border transition-colors shadow-sm
              ${filters.is_delivered === true 
                ? 'border-blue-500 bg-secondary text-link' 
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}
            `}
            onClick={() => handleFilterButtonClick({ is_delivered: true })}
        >
          Entregue
        </button>
        <button
            className={`
              px-3 py-1.5 text-sm whitespace-nowrap font-medium rounded-full border transition-colors shadow-sm
              ${filters.is_delivered === false 
                ? 'border-blue-500 bg-secondary text-link' 
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}
            `}
            onClick={() => handleFilterButtonClick({ is_delivered: false })}
        >
          Entrega a Combinar
        </button>
        <div className="flex items-center gap-2 md:gap-4 w-full sm:w-auto">
        <span className="text-sm font-medium text-gray-500">Cliente</span>
        <div className="relative flex-1 sm:flex-none sm:w-[16rem]">
          <MagnifyingGlass 
            size={18} 
            className="absolute top-1/2 left-3 transform -translate-y-1/2 text-gray-400" 
          />
          <input
            type="text"
            placeholder="Digite o @ ou nome do cliente"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-3 py-2 w-full text-sm bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        </div>
      </div>
    )
}