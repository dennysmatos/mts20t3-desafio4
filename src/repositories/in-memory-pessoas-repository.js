/**
 * Classe que implementa o padrão Repository utilizando a memória (RAM) como armazenamento.
 * Ideal para testes unitários ou prototipagem rápida, pois simula um banco de dados sem a latência de rede.
 */
class InMemoryPessoasRepository {
   /**
    * O construtor inicializa a estrutura de dados onde as pessoas serão guardadas.
    */
   constructor() {
      // Utilizamos um 'Map' por ser mais eficiente que um objeto literal para coleções que mudam muito.
      // O Map associa uma Chave (ID) a um Valor (Objeto da Pessoa).
      this.items = new Map()
   }

   /**
    * Insere uma nova pessoa na coleção.
    * @param {Object} person - Objeto contendo os dados da pessoa (deve ter um .id).
    * @returns {Object} - O objeto da pessoa que foi armazenado.
    */
   create(person) {
      // .set(chave, valor) adiciona ou atualiza o item no Map.
      this.items.set(person.id, person)
      return person
   }

   /**
    * Recupera todos os registros armazenados.
    * @returns {Array} - Uma lista contendo apenas os objetos das pessoas.
    */
   findAll() {
      // this.items.values() retorna um iterador.
      // Array.from() converte esse iterador em um Array comum do JavaScript.
      return Array.from(this.items.values())
   }

   /**
    * Busca uma pessoa específica pelo identificador único.
    * @param {string|number} id - O ID da pessoa.
    * @returns {Object|null} - Retorna o objeto se encontrado, ou null se não existir.
    */
   findById(id) {
      // O operador '|| null' garante que, se o .get() retornar 'undefined', a função devolva 'null'.
      // Isso padroniza o retorno para quem consome o repositório.
      return this.items.get(id) || null
   }

   /**
    * Substitui os dados de uma pessoa existente.
    * @param {string|number} id - O ID do registro a ser atualizado.
    * @param {Object} person - O novo objeto com os dados atualizados.
    * @returns {Object} - O objeto atualizado.
    */
   update(id, person) {
      // No Map, o .set() com uma chave já existente sobrescreve o valor anterior.
      this.items.set(id, person)
      return person
   }

   /**
    * Remove uma pessoa da memória.
    * @param {string|number} id - O ID do registro que deve ser apagado.
    * @returns {boolean} - Retorna true se o item existia e foi removido, false caso contrário.
    */
   delete(id) {
      // O método .delete() nativo do Map já remove o par chave/valor baseado na chave.
      return this.items.delete(id)
   }

   /**
    * Remove todos os registros, limpando o repositório completamente.
    * Muito utilizado em hooks de teste (como 'afterEach') para garantir isolamento entre testes.
    */
   clear() {
      // .clear() esvazia o Map instantaneamente.
      this.items.clear()
   }
}

// Exportação do módulo para ser instanciado em serviços ou arquivos de teste.
module.exports = { InMemoryPessoasRepository }
