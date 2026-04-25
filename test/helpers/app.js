// Importação da função de fábrica (createApp) que configura o servidor Express.
const { createApp } = require('../../src/app')

// Importação do repositório em memória, que servirá como um "banco de dados fake" para os testes.
// Isso garante que os testes sejam rápidos e não dependam de um banco de dados real externo.
const {
   InMemoryPessoasRepository,
} = require('../../src/repositories/in-memory-pessoas-repository')

// Importação do serviço que contém as regras de negócio da aplicação.
const { PessoasService } = require('../../src/services/pessoas-service')

/**
 * Função utilitária (Helper) para construir uma instância da aplicação isolada para testes.
 * Este padrão é conhecido como "Test Bed" ou "Test Fixture".
 * @returns {Object} - Retorna um objeto contendo a instância do app e suas dependências.
 */
function buildTestApp() {
   // Passo 1: Instancia um novo repositório limpo.
   // Como é 'InMemory', cada vez que chamamos buildTestApp(), temos um estado zerado.
   const pessoasRepository = new InMemoryPessoasRepository()

   // Passo 2: Instancia o serviço injetando o repositório recém-criado.
   const pessoasService = new PessoasService(pessoasRepository)

   // Passo 3: Cria a aplicação Express injetando as dependências específicas de teste.
   // Isso substitui o comportamento padrão da aplicação por esses objetos controlados.
   const app = createApp({ pessoasRepository, pessoasService })

   // Retorna todos os componentes para que o teste possa interagir diretamente com eles.
   // Por exemplo: o teste pode usar 'app' para fazer requisições HTTP e 'pessoasRepository' para validar o estado final.
   return {
      app,
      pessoasRepository,
      pessoasService,
   }
}

// Exporta a função utilitária para ser usada em arquivos de teste (.test.js ou .spec.js).
module.exports = { buildTestApp }
