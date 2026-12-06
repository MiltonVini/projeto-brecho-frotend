# Componentes e Estilo

## Componentes

- Declare como **named export de função**: `export function NomeDoComponente(props: NomeDoComponenteProps) {}`. Não use arrow function + `export default` (exceção legada: `App`).
- Props tipadas com `interface <Componente>Props` no topo do arquivo, desestruturadas na assinatura.
- Componentes de feedback controlados por boolean retornam `null` quando fechados: `if (!isOpen) return null`.
- Reaproveite os componentes existentes antes de criar novos:

| Componente | Uso |
|---|---|
| `Sidebar` | Navegação lateral de todas as páginas internas |
| `Label` | `<label>` padronizado (`text`, `inputName`) |
| `TextInput` / `NumberInput` | Inputs ligados ao `register` do React Hook Form (`NumberInput` usa `valueAsNumber`, `step=0.01`, `min=0`) |
| `RadioButtonInput` | Grupo de radios a partir de `options: {label, value}[]` |
| `SelectInput` / `MultiSelectInput` | `react-select` via `Controller` (`control`) |
| `ProductCatalog` | Seleção múltipla de produtos com busca, via `Controller` |
| `Modal` | Overlay de sucesso centralizado (`isOpen`, `message`) |
| `Toast` | Notificação de sucesso no topo (`isOpen`, `message`) |
| `LoadingModal` | Spinner de carregamento |
| `Button` | Botão padrão com `variant` `primary` (default), `secondary` ou `success`; repassa props nativas (`type`, `onClick`, `disabled`, `className`) |
| `StatusBadge` | Selo "Entregue" / "Entrega a Combinar" (`isDelivered`) |

## Estilização

- **Tailwind CSS v4** é o padrão — classes utilitárias direto no JSX. Não há `tailwind.config`; customizações vão em `src/index.css` via `@theme` se necessário.
- **CSS Modules** (`components/styles/<componente>.module.css`, importado como `styles`) apenas quando o estilo for complexo demais para utilitárias (posicionamento fixo, grids de tabela, animações). Não crie CSS global.
- Classes condicionais com template literal: `` className={`base ${cond ? 'a' : 'b'}`} ``. Se a lógica se repetir, extraia para uma função/constante (ex.: `variantClasses` em `Button`).
- Ícones: **apenas `@phosphor-icons/react`**, com `size` explícito (22 na sidebar, 24–32 em buscas/listas, 48 em modal).
- Datas exibidas com `date-fns`: `format(new Date(valor), 'dd/MM/yyyy')`.
- Valores monetários exibidos como `` `R$ ${valor}` ``.

## Paleta e tokens

As cores do projeto são tokens em `src/index.css` (`@theme`). Use as classes geradas em vez do hex:

| Token | Valor | Classes |
|---|---|---|
| `primary` | `#CFECF4` / hover `#B0CDEE` | `bg-primary hover:bg-primary-hover` |
| `secondary` | `#CFE0F4` / hover `#B0D0EF` | `bg-secondary hover:bg-secondary-hover` |
| `success` | `#84D19B` / hover `#6FBF87` | `bg-success hover:bg-success-hover` |
| `link` | `#054AA4` | `text-link` |

Padrões visuais (mantenha em telas novas):

| Papel | Classes |
|---|---|
| Fundo da aplicação | `bg-gray-50` (já aplicado no `body`) |
| Título de página | `text-2xl font-semibold tracking-tight text-gray-900 mb-6` |
| Card | `bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm` (formulário: com `max-w-xl`) |
| Input | `w-full px-3 py-2 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20` |
| Label | `block text-sm font-medium text-gray-700 mb-1` |
| Botão | componente `Button` (não repita as classes) |
| Status de sacolinha | componente `StatusBadge` |
| Link | `font-medium text-link hover:underline` |
| Tabela | container `rounded-xl border border-gray-200 bg-white shadow-sm`; `thead` com `bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500`; linhas com `border-b border-gray-100 hover:bg-gray-50` |

Cor nova que se repete → registre como token em `@theme`, não espalhe hex arbitrário.

## Textos da UI

- Toda a interface é em **português (pt-BR)**: "Sacolinha", "Cadastrar", "Entregue", "Entrega a Combinar".
- O domínio usa "sacolinha" na UI e `bag` no código.
