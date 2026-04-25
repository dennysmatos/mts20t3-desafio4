// Importação do framework Express, a base para construção da nossa aplicação Web e API.
const express = require('express')

// Importação do middleware 'body-parser', que transforma o corpo das requisições (JSON) em objetos JavaScript.
const bodyParser = require('body-parser')

// Importação do módulo para integrar a interface visual do Swagger, permitindo testar rotas pelo navegador.
const swaggerUi = require('swagger-ui-express')

// Importação dos roteadores e lógica de negócio (Serviços e Repositórios).
const authRouter = require('./routes/auth')
const { createPessoasRouter } = require('./routes/pessoas')
const {
   InMemoryPessoasRepository,
} = require('./repositories/in-memory-pessoas-repository')
const { PessoasService } = require('./services/pessoas-service')

// Importação do arquivo de especificação OpenAPI (JSON) que descreve os endpoints para o Swagger.
const openapi = require('./resources/openapi.json')

/**
 * Função de Fábrica (Factory Function) para criar a instância da aplicação.
 * @param {Object} dependencies - Permite injetar versões customizadas de serviços (útil para testes unitários).
 * @returns {Express} - Retorna o objeto 'app' do Express configurado.
 */
function createApp(dependencies = {}) {
   // Inicializa o Repositório: Usa o injetado ou cria uma nova instância em memória por padrão.
   const pessoasRepository =
      dependencies.pessoasRepository || new InMemoryPessoasRepository()

   // Inicializa o Serviço: Injeta o repositório dentro do serviço (Injeção de Dependência).
   const pessoasService =
      dependencies.pessoasService || new PessoasService(pessoasRepository)

   // Criação da instância principal do servidor Express.
   const app = express()

   // Configura o middleware para que a API consiga ler dados enviados no formato JSON.
   app.use(bodyParser.json())

   // Registro das Rotas:
   // Rotas de autenticação (Login/Logout).
   app.use('/auth', authRouter)

   // Rotas de Pessoas: Passamos o serviço para o roteador (Injeção de Dependência).
   app.use('/pessoas', createPessoasRouter({ pessoasService }))

   // Documentação da API: Disponibiliza a interface Swagger no caminho '/docs'.
   app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

   /**
    * Middleware Global de Erros: Captura qualquer 'throw new Error' ou 'next(err)' disparado na aplicação.
    */
   app.use((err, req, res, next) => {
      // Se a resposta já foi enviada ao cliente, delega para o tratamento padrão do Express.
      if (res.headersSent) {
         return next(err)
      }

      // Registra o erro no console (log) apenas se não estivermos em ambiente de teste, para evitar poluição visual.
      if (!err.status && process.env.NODE_ENV !== 'test') {
         console.error(err)
      }

      // Retorna a resposta de erro padronizada em JSON.
      // Se o erro tiver um código (ex: 404), usa ele; caso contrário, usa 500 (Erro Interno).
      return res
         .status(err.status || 500)
         .json({ error: err.message || 'erro interno' })
   })

   return app
}

// Exporta a função para que o servidor possa ser iniciado em um arquivo (ex: server.js)
// ou testado em outro (ex: app.test.js).
module.exports = { createApp }
