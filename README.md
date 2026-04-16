# Central Pessoas API

API REST para cadastro centralizado de pessoas físicas e jurídicas.

Principais pontos:

- Node.js + Express
- Autenticação via Bearer Token (JWT) para usuário admin
- CRUD para pessoas (físicas e jurídicas)
- Testes com Mocha, Chai e Supertest

Como usar

1. Instale dependências:

```bash
npm install
```

2. Rode os testes:

```bash
npm test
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

Notas:

- Este projeto usa armazenamento em memória para simplificar. Para produção, troque por um DB.
