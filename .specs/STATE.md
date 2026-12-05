# STATE

## Decisions

### AD-001
- **Decision**: Toda URL de rota do frontend é escrita em inglês (`/signup`, `/bags/new`), mesmo quando o texto da tela é pt-BR.
- **Reason**: Pedido do usuário em 2026-12-05 — user: "url das rotas sempre em inglês, por favor". Segue a regra do projeto de código em inglês e UI em pt-BR.
- **Trade-off**: A URL não espelha o rótulo da tela ("Criar conta" → `/signup`).
- **Scope**: Todas as rotas novas registradas em `src/Routes.tsx`. Rotas existentes já estão em inglês.
- **Date**: 2026-12-05
- **Status**: active

### AD-002
- **Decision**: O item "Cadastrar Sacolinha" da sidebar navega para a tela dedicada `/bags/new`, e não para `/sales`.
- **Reason**: Pergunta: "Quais telas de cadastro entram — só o cadastro de loja/usuário, ou também uma tela 'Cadastrar Sacolinha'?" — user: "As duas". Substitui o destino definido em FSTAB-23 da feature `frontend-stabilization`.
- **Trade-off**: A criação de sacola continua existindo também dentro da tela de vendas; há dois caminhos para a mesma ação.
- **Scope**: `components/sidebar.tsx`; FSTAB-23/T13 de `frontend-stabilization` passa a apontar para `/bags/new`.
- **Date**: 2026-12-05
- **Status**: active

## Handoff

[nenhuma pausa registrada]
