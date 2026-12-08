# AJEITA — MVP de validação

Marketplace local de serviços para Guimarães e arredores.

## Stack

- React + TypeScript + Vite
- Vercel (frontend e funções API Node.js)
- Neon PostgreSQL (base de dados)
- Clerk (autenticação)
- Cloudflare R2 (armazenamento privado de ficheiros)

## Executar localmente

Requer Node.js 20.9 ou superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Para testar as funções API localmente, ligar o projecto à Vercel e executar `npx vercel dev`.

## Build e validação

```bash
npm run typecheck:api
npm run build
```

## Infraestrutura

Consultar [docs/architecture.md](docs/architecture.md) para criar e ligar Neon, Clerk, Cloudflare R2 e variáveis de ambiente.

Executar a migração inicial `database/migrations/0001_initial.sql` no SQL Editor do Neon antes de utilizar os endpoints que acedem à base de dados.

## Estado actual

- [x] Esquema PostgreSQL inicial para utilizadores, papéis, prestadores, pedidos, propostas e ficheiros.
- [x] Base de API Vercel com verificação de tokens Clerk.
- [x] Criação de pedidos autenticados e consulta administrativa protegida.
- [x] Geração de URLs de upload temporárias para R2.
- [x] ClerkProvider preparado no ponto de entrada React.
- [ ] Criar projecto Neon e aplicar a migração.
- [ ] Criar aplicação Clerk e configurar as chaves.
- [ ] Criar bucket privado R2 e gerar credenciais limitadas ao bucket.
- [ ] Adicionar as variáveis secretas à Vercel.
- [ ] Migrar os formulários e o painel demonstrativo para a API autenticada.
- [ ] Implementar criação/gestão de propostas, chat, pagamentos, rate limiting, auditoria e testes de autorização.

**Não publicar com dados reais ainda.** A interface actual continua parcialmente em modo de demonstração/localStorage. A autenticação e os endpoints de backend estão preparados, mas os serviços externos e as variáveis ainda não foram ligados. O painel demonstrativo não deve ser utilizado para gerir dados reais.
