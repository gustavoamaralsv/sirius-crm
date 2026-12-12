# Sirius CRM

**Mini-CRM inteligente com triagem comercial por IA e automação em n8n**

Desafio prático — Processo Seletivo 2026 | Sirius Advisory LLC
Candidato: **Gustavo Amaral**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-workflow-EA4B71)

---

## Sumário

1. [Visão geral](#visão-geral)
2. [Funcionalidades](#funcionalidades)
3. [Como executar](#como-executar)
4. [Arquitetura](#arquitetura)
5. [Integração com n8n e IA](#integração-com-n8n-e-ia)
6. [Workflow no n8n](#workflow-no-n8n)
7. [Cenários de teste](#cenários-de-teste)
8. [Limitações conhecidas](#limitações-conhecidas)

---

## Visão geral

O Sirius CRM centraliza o cadastro de leads vindos de canais como WhatsApp e redes sociais e apoia a triagem comercial com Inteligência Artificial.

A aplicação permite cadastrar contatos, acompanhar o funil de atendimento (**Novo**, **Em andamento** e **Concluído**) e acionar um workflow no n8n que analisa a mensagem do cliente e devolve a **categoria**, a **prioridade** e uma **sugestão de resposta comercial**.

> Nenhuma mensagem é enviada aos clientes. A resposta gerada é apenas uma sugestão para a equipe comercial. Todos os dados utilizados em desenvolvimento e testes são fictícios.

## Funcionalidades

### Aplicação web

- **Cadastro de leads** com nome completo, WhatsApp e mensagem, com validação de campos (React Hook Form + Zod).
- **Indicadores do funil** (total, novos, em andamento e concluídos), calculados a partir dos dados reais.
- **Gestão de status** diretamente na tabela de contatos.
- **Busca e filtros** por nome, WhatsApp ou conteúdo da mensagem, e por status.
- **Visualização da mensagem completa** em modal.
- **Persistência local** via `localStorage`, mantendo os dados após recarregar a página ou fechar o navegador.
- **Análise com IA** por contato, com indicador de carregamento, bloqueio de requisições duplicadas, tratamento de erros e opção de tentar novamente.
- **Interface em português (pt-BR)**, responsiva e com foco em acessibilidade (rótulos, foco visível e contraste).

### Automação e IA

- **Webhook `POST`** que recebe `name`, `whatsapp` e `message`.
- **Classificação por LLM** (API Groq) com *system prompt* contendo as regras de negócio da Sirius Advisory e saída restrita a um objeto JSON.
- **Validação e normalização** da resposta da IA em um nó de código, garantindo apenas as chaves `categoria`, `prioridade` e `resposta`.
- **Resposta síncrona** ao chamador via *Respond to Webhook*.

## Como executar

### Pré-requisitos

- Node.js 18.18 ou superior
- npm

### Instalação

```bash
# 1. Instalar as dependências
npm install

# 2. Configurar as variáveis de ambiente
cp .env.example .env.local   # defina N8N_WEBHOOK_URL

# 3. Iniciar o servidor de desenvolvimento
npm run dev                  # http://localhost:3000
```

### Qualidade

```bash
npm test             # testes unitários (Vitest)
npm run typecheck    # verificação de tipos (TypeScript strict)
npm run lint         # ESLint
```

### Variáveis de ambiente

Configure em `.env.local`. Nenhuma delas deve usar o prefixo `NEXT_PUBLIC_`.

| Variável | Descrição |
| :--- | :--- |
| `N8N_WEBHOOK_URL` | URL do webhook do n8n. Uso exclusivo no servidor. |
| `N8N_WEBHOOK_AUTH_HEADER_NAME` | (Opcional) Nome do cabeçalho de autenticação configurado como *Header Auth* no n8n. |
| `N8N_WEBHOOK_AUTH_HEADER_VALUE` | (Opcional) Valor correspondente ao cabeçalho acima. |
| `N8N_TIMEOUT_MS` | Tempo limite da chamada ao n8n, em milissegundos (padrão: `30000`). |
| `ALLOW_MOCK_ANALYSIS` | `true` permite operar sem n8n usando regras determinísticas locais. O resultado é identificado como **simulado** na interface e salvo com `source: "mock"`. Nunca representa saída de IA. |

## Arquitetura

O projeto segue princípios pragmáticos de Domain-Driven Design e Clean Architecture, organizado por módulos de negócio. Cada módulo é dividido em quatro camadas:

```text
src/
├── app/                        # App Router (páginas e route handlers)
│   └── api/analyze/route.ts    # POST /api/analyze (BFF para o n8n)
├── components/                 # Layout e componentes de UI reutilizáveis
├── lib/                        # Utilitários e schemas de validação compartilhados
└── modules/
    ├── contacts/               # Gestão de leads e status de atendimento
    │   ├── domain/             # Entidades, value objects e contratos de repositório
    │   ├── application/        # Casos de uso (criar, listar, atualizar status, salvar análise)
    │   ├── infrastructure/     # Repositório em localStorage
    │   └── presentation/       # Componentes, hooks e estado de tela
    └── ai-analysis/            # Qualificação assistida por IA
        ├── domain/             # Normalização e contratos da análise
        ├── application/        # Caso de uso AnalyzeContact
        ├── infrastructure/     # Cliente do n8n, gateway HTTP e analisador simulado
        └── presentation/
```

### Persistência desacoplada

- **Implementação ativa:** `localStorage` do navegador, por meio de `LocalStorageContactRepository`.
- **Extensibilidade:** PostgreSQL **não** está implementado neste escopo. Para trocar a camada de dados, basta implementar a interface `ContactRepository` e atualizar o *composition root* em `presentation/hooks/use-contacts.ts`. Regras de domínio e componentes de UI não são afetados.

## Integração com n8n e IA

Toda a comunicação com o n8n ocorre no servidor (*Backend-for-Frontend*), evitando expor URLs de automação ou credenciais ao navegador.

1. **Rota interna `POST /api/analyze`:** valida a requisição e chama o webhook do n8n com timeout configurável.
2. **Contrato enxuto:** ao n8n são enviados apenas `name`, `whatsapp` e `message`.
3. **Validação e normalização:** a resposta (`categoria`, `prioridade`, `resposta`) é validada e convertida para os enums internos (por exemplo, `Abertura de empresa` → `BUSINESS_OPENING` e `Alta` → `HIGH`). Categorias ou prioridades inválidas, resposta vazia e payloads malformados são rejeitados.
4. **Erros seguros:** o navegador recebe mensagens genéricas e códigos HTTP adequados (400, 502, 503 e 504), sem detalhes internos.
5. **Retentativas:** um *timeout* não garante que o workflow deixou de executar. Uma nova tentativa dispara uma nova análise e atualiza o registro do contato, podendo gerar execuções duplicadas no n8n.

## Workflow no n8n

O workflow exportado está em [`n8n/sirius-lead-analysis.json`](n8n/sirius-lead-analysis.json).

```text
Webhook (POST) → HTTP Request (Groq API) → Code (parse e validação do JSON) → Respond to Webhook
```

| Campo | Valores aceitos |
| :--- | :--- |
| `categoria` | `Abertura de empresa`, `Consultoria`, `Produtos digitais`, `Outros serviços` |
| `prioridade` | `Alta`, `Média`, `Baixa` |
| `resposta` | Texto em português do Brasil com a sugestão comercial |

A chave da API do provedor de IA é mantida apenas no n8n e nunca é exposta ao navegador.

### Como configurar o workflow

1. No n8n, importe o arquivo `n8n/sirius-lead-analysis.json` (*Import from file*).
2. No nó **HTTP Request**, selecione uma credencial do tipo *Header Auth* com o nome `Authorization` e o valor `Bearer <SUA_CHAVE_GROQ>` (chave gratuita em console.groq.com). A chave não acompanha esta entrega.
3. Ative (publique) o workflow e copie a **Production URL** do nó *Webhook* para `N8N_WEBHOOK_URL` no `.env.local`.

## Cenários de teste

Mensagens fictícias utilizadas na validação do fluxo completo (aplicação, n8n e IA):

| # | Cenário | Mensagem |
| :--- | :--- | :--- |
| 1 | Cliente com dúvidas | *"Quero abrir uma empresa no Paraguai, mas não sei se é melhor EAS ou Unipersonal. Ainda não tenho cédula."* |
| 2 | Cliente pronto para contratar | *"Já tenho cédula paraguaia e quero contratar o serviço de abertura de EAS."* |
| 3 | Cliente em pesquisa | *"Ainda não quero abrir empresa. Gostaria de aprender mais sobre negócios no Paraguai."* |

As respostas geradas pela IA variam a cada execução.

## Limitações conhecidas

- Os dados ficam no `localStorage` de cada navegador: não são compartilhados entre usuários ou dispositivos.
- A aplicação não possui autenticação de usuários.
- Não há testes end-to-end automatizados; a cobertura atual é de testes unitários.
- O modo simulado (`ALLOW_MOCK_ANALYSIS`) existe apenas para desenvolvimento e não substitui a análise por IA.

---

Desenvolvido por **Gustavo Amaral** para o Processo Seletivo Sirius Advisory LLC (2026).
