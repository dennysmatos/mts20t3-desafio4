/**
 * Classe personalizada para tratamento de erros HTTP que estende a classe nativa 'Error'.
 * Criar classes de erro customizadas permite capturar metadados adicionais, como códigos de status.
 */
class HttpError extends Error {
   /**
    * O construtor é chamado sempre que usamos 'new HttpError(...)'.
    * @param {number} status - O código de status HTTP (ex: 404, 401, 500).
    * @param {string} message - A descrição textual do erro.
    */
   constructor(status, message) {
      // O método super() chama o construtor da classe pai (Error).
      // Isso garante que a propriedade 'message' seja configurada corretamente e a stack trace seja gerada.
      super(message)

      // Sobrescreve o nome padrão do erro de 'Error' para 'HttpError'.
      // Isso facilita a identificação do tipo de erro em logs ou blocos catch.
      this.name = 'HttpError'

      // Adiciona uma propriedade personalizada 'status' à instância do erro.
      // Útil para que middlewares do Express, por exemplo, saibam qual código enviar ao cliente.
      this.status = status
   }
}

// Exporta a classe utilizando o padrão CommonJS.
// Outros arquivos poderão importar para lançar erros como: throw new HttpError(404, 'Não encontrado').
module.exports = { HttpError }
