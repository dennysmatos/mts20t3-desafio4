// Importação da classe de erro customizada para lançar falhas com código 400 (Bad Request).
const { HttpError } = require('../errors/http-error')

// Lista de valores permitidos para o campo 'tipo', garantindo integridade dos dados.
const PERSON_TYPES = ['fisica', 'juridica']

/**
 * Remove qualquer caractere que não seja um número de uma string (ex: pontos e traços).
 * @param {string} value - O documento formatado (ex: "123.456.789-00").
 * @returns {string} - Apenas os dígitos (ex: "12345678900").
 */
function normalizeDocument(value) {
   // O uso de regex /\D/g encontra tudo que "não é dígito" e substitui por vazio.
   return value.replace(/\D/g, '')
}

/**
 * Valida se um campo obrigatório é uma string preenchida.
 */
function validateRequiredString(value, fieldName) {
   if (typeof value !== 'string' || value.trim().length === 0) {
      throw new HttpError(400, `${fieldName} é obrigatório`)
   }
}

/**
 * Valida um campo opcional, mas que se enviado, deve ser uma string válida.
 */
function validateOptionalString(value, fieldName) {
   // O 'undefined' é permitido, mas se houver valor, ele não pode ser vazio.
   if (
      value !== undefined &&
      (typeof value !== 'string' || value.trim().length === 0)
   ) {
      throw new HttpError(400, `${fieldName} inválido`)
   }
}

/**
 * Verifica se todos os dígitos de uma string são iguais (ex: "111.111.111-11").
 * CPFs e CNPJs com todos os números iguais passam no cálculo matemático, mas são inválidos.
 */
function hasAllDigitsEqual(value) {
   return /^(\d)\1+$/.test(value)
}

/**
 * Lógica matemática para calcular o dígito verificador do CPF.
 * @param {string} value - Os 9 ou 10 primeiros dígitos do CPF.
 * @param {number} factor - O peso inicial do multiplicador (10 ou 11).
 */
function calculateCpfCheckDigit(value, factor) {
   let total = 0

   for (const digit of value) {
      total += Number(digit) * factor
      factor -= 1
   }

   const remainder = total % 11
   // Regra do CPF: Se o resto for menor que 2, o dígito é 0. Caso contrário, é 11 menos o resto.
   return remainder < 2 ? 0 : 11 - remainder
}

/**
 * Lógica matemática para calcular o dígito verificador do CNPJ.
 * @param {string} value - A base do CNPJ.
 * @param {Array} factors - Array com os pesos multiplicadores específicos do CNPJ.
 */
function calculateCnpjCheckDigit(value, factors) {
   const total = value.split('').reduce((sum, digit, index) => {
      return sum + Number(digit) * factors[index]
   }, 0)

   const remainder = total % 11
   return remainder < 2 ? 0 : 11 - remainder
}

/**
 * Valida se um CPF é matematicamente válido.
 */
function validateCpf(value) {
   const cpf = normalizeDocument(value)

   // Validação básica de tamanho e números repetidos.
   if (cpf.length !== 11 || hasAllDigitsEqual(cpf)) {
      throw new HttpError(400, 'cpf inválido')
   }

   // Validação do 1º e 2º dígito verificador.
   const firstDigit = calculateCpfCheckDigit(cpf.slice(0, 9), 10)
   const secondDigit = calculateCpfCheckDigit(cpf.slice(0, 10), 11)

   // Compara se o CPF enviado é igual à base + dígitos calculados.
   if (cpf !== `${cpf.slice(0, 9)}${firstDigit}${secondDigit}`) {
      throw new HttpError(400, 'cpf inválido')
   }
}

/**
 * Valida se um CNPJ é matematicamente válido.
 */
function validateCnpj(value) {
   const cnpj = normalizeDocument(value)

   if (cnpj.length !== 14 || hasAllDigitsEqual(cnpj)) {
      throw new HttpError(400, 'cnpj inválido')
   }

   const firstBase = cnpj.slice(0, 12)
   const secondBase = cnpj.slice(0, 13)

   // Pesos oficiais do algoritmo de validação do CNPJ.
   const firstDigit = calculateCnpjCheckDigit(
      firstBase,
      [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
   )
   const secondDigit = calculateCnpjCheckDigit(
      secondBase,
      [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
   )

   if (cnpj !== `${firstBase}${firstDigit}${secondDigit}`) {
      throw new HttpError(400, 'cnpj inválido')
   }
}

/**
 * Função principal de validação do objeto Pessoa.
 * @param {Object} payload - Dados recebidos na requisição.
 * @param {boolean} partial - Se true, ignora campos ausentes (usado no método PUT/PATCH).
 */
function validatePessoaPayload(payload, { partial = false } = {}) {
   // Garante que o payload é um objeto válido e não um array ou nulo.
   if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new HttpError(400, 'corpo da requisição inválido')
   }

   // Valida o tipo de pessoa (fisica ou juridica).
   if (!partial || payload.tipo !== undefined) {
      if (!PERSON_TYPES.includes(payload.tipo)) {
         throw new HttpError(400, 'tipo de pessoa inválido')
      }
   }

   // Valida o nome.
   if (!partial || payload.nome !== undefined) {
      validateRequiredString(payload.nome, 'nome')
   }

   // Campos opcionais que, se presentes, devem ser strings válidas.
   validateOptionalString(payload.email, 'email')
   validateOptionalString(payload.telefone, 'telefone')

   // Regras específicas para Pessoa Física.
   if (payload.tipo === 'fisica') {
      if (!partial || payload.cpf !== undefined) {
         validateRequiredString(payload.cpf, 'cpf')
         validateCpf(payload.cpf)
      }
      // Impede o envio de CNPJ se o tipo for físico.
      if (payload.cnpj !== undefined) {
         throw new HttpError(
            400,
            'cnpj não deve ser informado para pessoa física',
         )
      }
   }

   // Regras específicas para Pessoa Jurídica.
   if (payload.tipo === 'juridica') {
      if (!partial || payload.cnpj !== undefined) {
         validateRequiredString(payload.cnpj, 'cnpj')
         validateCnpj(payload.cnpj)
      }
      // Impede o envio de CPF se o tipo for jurídico.
      if (payload.cpf !== undefined) {
         throw new HttpError(
            400,
            'cpf não deve ser informado para pessoa jurídica',
         )
      }
   }
}

// Exporta as constantes e a função de validação para uso no Service ou Middleware.
module.exports = {
   PERSON_TYPES,
   validatePessoaPayload,
}
