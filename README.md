# Lumen

Aplicação de pesquisa assistida por IA com conversas e histórico por usuário.

## Como explorar

Entre pela rota `/auth`, inicie uma pesquisa e retome a conversa em `/chat`. A camada de servidor envia o contexto ao provedor configurado.

## Desenvolvimento local

O projeto usa React, TypeScript e TanStack Start e Nitro. Use Node.js 22.13+ e npm. Na raiz do repositório, execute

```sh
npm ci --legacy-peer-deps
cp .env.example .env
```

Preencha o arquivo local conforme o [modelo](.env.example). Mantenha chaves privadas no servidor. Variáveis com prefixo `VITE_` ficam visíveis no navegador.

Inicie com `npm run dev` e abra o endereço indicado pelo terminal.

## Onde alterar

- [Estrutura da aplicação](src/routes/__root.tsx)
- [`src/lib/api/research.functions.ts`](src/lib/api/research.functions.ts)
- [Dependências e comandos](package.json)

Configure AI_CHAT_URL com a URL completa de chat completions, AI_API_KEY e AI_MODEL no servidor. O banco precisa corresponder aos tipos em src/integrations/supabase/types.ts. Para uma base vazia, há um [esquema inicial](supabase/bootstrap.sql) elaborado a partir dos tipos da aplicação. Revise o SQL antes de aplicá-lo. Ele cria as tabelas de perfis, conversas e mensagens com políticas de acesso por usuário. Verifique o isolamento com duas contas de teste. O histórico da conversa é enviado ao provedor de IA ao solicitar uma resposta.

## Validação e publicação

Use `npm run lint` para verificar o código. Gere a versão de produção com `npm run build`. Execute `node .output/server/index.mjs` em um ambiente Node com as variáveis configuradas.

