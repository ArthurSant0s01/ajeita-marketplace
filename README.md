# AJEITA — MVP de validação

Marketplace local de serviços para Guimarães e arredores.

## Stack
- React + TypeScript + Vite
- Supabase (integração opcional por variáveis de ambiente)
- Vercel (deploy manual após revisão)

## Serviços iniciais
Remodelações, pladur, pintura, electricidade, canalização, pequenas reparações, jardinagem, limpezas, construção civil e carpintaria.

## Executar localmente
Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Supabase
1. Criar projecto Supabase.
2. Rever e executar `supabase/schema.sql`.
3. Configurar Auth e políticas RLS estritas antes de usar dados reais.
4. Copiar `.env.example` para `.env.local`.
5. Preencher `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

## Limitações deste MVP
- O painel interno não tem autenticação. Não publicar aberto nem guardar dados reais nele.
- O formulário de registo não verifica identidade, certificações, seguros ou qualificações.
- As propostas são registadas pelo operador; o prestador ainda não tem área autenticada.
- Sem pagamentos, chat, notificações ou contratos electrónicos.
- Sem Supabase, os dados ficam apenas no navegador local.
- A ligação Supabase é inicial e requer Auth, RLS e regras de autorização antes da produção.

## Próxima fase
Implementar autenticação, perfis (cliente/prestador/admin), políticas RLS e testes; só depois ligar dados reais.
