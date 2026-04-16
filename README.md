# Central Pessoas API

API REST para cadastro centralizado de pessoas físicas e jurídicas.

## Visão geral

Principais pontos:

- Node.js + Express
- Autenticação via Bearer Token (JWT) para usuário admin
- CRUD para pessoas (físicas e jurídicas)
- Testes com Mocha, Chai e Supertest
- Documentação OpenAPI disponível em `/docs`

## Boas práticas aplicadas

- Separação entre rotas, serviços, validações, configuração e repositório em memória
- Tratamento centralizado de erros HTTP
- App factory para facilitar isolamento em testes
- Testes unitários para regra de negócio e validações
- Testes de integração para autenticação, autorização, documentação e CRUD

## Como usar

1. Instale dependências:

```bash
npm install
```

2. Rode os testes:

```bash
npm test
```

Para rodar apenas parte da suíte:

```bash
npm run test:unit
npm run test:integration
```

3. Inicie a API:

```bash
npm start
```

Login de admin (in-memory):

- usuário: admin
- senha: admin123

Variáveis de ambiente:

- JWT_SECRET (opcional) - segredo para assinar tokens
- PORT (opcional)

## Endpoints

- `POST /auth/login`
- `GET /pessoas`
- `POST /pessoas`
- `GET /pessoas/:id`
- `PUT /pessoas/:id`
- `DELETE /pessoas/:id`
- `GET /docs`

## Qualidade automatizada

- Suíte local via `npm test`
- Workflow CI em `.github/workflows/ci.yml` para validação automática em push e pull request

## Bruno API Client

- Collection criada em `src/resources/bruno/central-pessoas-api`
- Ambiente local em `src/resources/bruno/central-pessoas-api/environments/local.bru`
- A collection reaproveita variáveis de ambiente e variáveis de execução, como `adminToken`, `pessoaFisicaId` e `pessoaJuridicaId`
- Ordem recomendada no Bruno: autenticar em `Login Admin` e depois executar os cenários de `Pessoas`

## Notas

- Este projeto usa armazenamento em memória para simplificar. Para produção, troque por um DB.
