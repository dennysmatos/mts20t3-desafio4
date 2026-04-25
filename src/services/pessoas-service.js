// Importação da função v4 da biblioteca 'uuid' para gerar identificadores únicos universais.
// Isso garante que cada pessoa cadastrada tenha um ID exclusivo e impossível de duplicar.
const { v4: uuidv4 } = require('uuid')

// Importação da classe de erro customizada para lançar exceções com códigos de status HTTP.
const { HttpError } = require('../errors/http-error')

// Importação da função de validação para garantir que os dados recebidos seguem as regras de negócio.
const { validatePessoaPayload } = require('../validators/pessoa-validator')

/**
 * Camada de Serviço (Service Layer): Contém a lógica de negócio da aplicação.
 * Ela serve como ponte entre as rotas (entrada de dados) e o repositório (armazenamento).
 */
class PessoasService {
   /**
    * O construtor recebe o repositório por Injeção de Dependência.
    * Isso torna o serviço fácil de testar, pois podemos passar um repositório de memória ou de banco real.
    * @param {Object} repository - Instância do repositório que lida com os dados.
    */
   constructor(repository) {
      this.repository = repository
   }

   /**
    * Orquestra a criação de uma nova pessoa.
    * @param {Object} payload - Dados brutos vindos da requisição.
    * @returns {Object} - Objeto da pessoa salva.
    */
   create(payload) {
      // Passo 1: Valida se os campos obrigatórios (como nome, idade) estão presentes e corretos.
      validatePessoaPayload(payload)

      // Passo 2: Cria o objeto final mesclando um novo ID gerado com os dados recebidos (...payload).
      const person = { id: uuidv4(), ...payload }

      // Passo 3: Solicita ao repositório que persista os dados.
      return this.repository.create(person)
   }

   /**
    * Recupera a lista completa de pessoas sem aplicar filtros.
    */
   list() {
      return this.repository.findAll()
   }

   /**
    * Busca uma pessoa e valida sua existência.
    * @param {string} id - ID único da pessoa.
    * @throws {HttpError} - Se a pessoa não existir no banco.
    */
   getById(id) {
      const person = this.repository.findById(id)
      // Verificação de segurança: Se o repositório retornar nulo, lançamos erro 404.
      if (!person) {
         throw new HttpError(404, 'não encontrado')
      }
      return person
   }

   /**
    * Atualiza parcialmente ou totalmente os dados de uma pessoa.
    */
   update(id, payload) {
      // Passo 1: Verifica se o registro realmente existe antes de tentar atualizar.
      const current = this.repository.findById(id)
      if (!current) {
         throw new HttpError(404, 'não encontrado')
      }

      // Passo 2: Mescla os dados atuais com os novos dados do payload, mantendo o ID original.
      const updated = { ...current, ...payload, id }

      // Passo 3: Valida o resultado final. O parâmetro '{ partial: true }' indica que nem todos os campos são obrigatórios agora.
      validatePessoaPayload(updated, { partial: true })

      // Passo 4: Envia o objeto atualizado para o repositório.
      return this.repository.update(id, updated)
   }

   /**
    * Remove um registro e valida se a remoção foi bem-sucedida.
    * @param {string} id - ID da pessoa a ser excluída.
    */
   delete(id) {
      // O repositório deve retornar um booleano indicando se conseguiu deletar.
      const deleted = this.repository.delete(id)

      // Se 'deleted' for falso, significa que o ID passado não existia.
      if (!deleted) {
         throw new HttpError(404, 'não encontrado')
      }
   }
}

// Exportação do módulo para ser utilizado na configuração do roteador da API.
module.exports = { PessoasService }
