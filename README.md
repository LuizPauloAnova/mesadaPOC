# Gerenciador de Mesada

POC de aprendizado para simular uma versão simplificada de um gerenciador de mesada, com frontend em React, API em ASP.NET Core e persistência em MySQL.

## O que a POC cobre

- cadastro e login simples de responsável
- gerenciamento de filhos com mesada padrão
- créditos e débitos por filho
- validação de saldo para não deixar negativo
- filtros por filho, tipo, categoria e período
- dashboard financeiro e fechamento mensal
- exportação de CSV por filho e por filtro

## Stack

- Frontend: React + TypeScript + Vite
- Backend: ASP.NET Core
- Banco de dados: MySQL com Entity Framework Core

## Estrutura

- `src/`: aplicação frontend
- `backend/MesadaPoc.Api/`: API e acesso a dados

## Como rodar

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend/MesadaPoc.Api
dotnet restore
dotnet ef database update
dotnet run
```

## Fluxo principal

1. Criar um responsável ou fazer login
2. Cadastrar filhos com mesada padrão
3. Entrar no portal financeiro
4. Lançar créditos e débitos
5. Consultar dashboard, filtros, fechamento mensal e CSV

## Observacoes

- Esta POC foi pensada para aprendizado e apresentação interna
- O login é simples, mas a senha já é armazenada com hash no backend
- O layout mobile ainda não foi priorizado nesta etapa
