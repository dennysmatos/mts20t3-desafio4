// Importação da função 'expect' da biblioteca Chai.
// O Chai é uma biblioteca de asserção que permite escrever testes em um estilo mais próximo da linguagem natural (BDD).
const { expect } = require('chai')

// Importação da função de validação que será testada.
// Esta função contém as regras de negócio para validar objetos de pessoas físicas e jurídicas.
const {
   validatePessoaPayload,
} = require('../../src/validators/pessoa-validator')

// Bloco 'describe' agrupa os testes unitários focados na lógica do validador.
describe('Pessoa validator', () => {
   // Teste de Caminho Feliz: Valida se um objeto perfeitamente preenchido passa sem erros.
   it('aceita pessoa física válida', () => {
      // 'expect(() => ...) .to.not.throw()' verifica se a execução da função NÃO dispara nenhuma exceção (erro).
      expect(() =>
         validatePessoaPayload({
            tipo: 'fisica',
            nome: 'Maria',
            cpf: '529.982.247-25',
            email: 'maria@example.com',
         }),
      ).to.not.throw()
   })

   // Teste de Campo Obrigatório: Verifica se a ausência da propriedade 'nome' bloqueia a operação.
   it('rejeita payload sem nome', () => {
      // 'to.throw(mensagem)' valida se o erro lançado contém exatamente o texto esperado.
      expect(() =>
         validatePessoaPayload({
            tipo: 'fisica',
            cpf: '529.982.247-25',
         }),
      ).to.throw('nome é obrigatório')
   })

   // Teste de Integridade de Dado: Verifica se o algoritmo de validação de CPF está rejeitando números inválidos.
   it('rejeita cpf inválido', () => {
      expect(() =>
         validatePessoaPayload({
            tipo: 'fisica',
            nome: 'Maria',
            cpf: '123.456.789-00', // CPF com formato correto, mas matematicamente inválido.
         }),
      ).to.throw('cpf inválido')
   })

   // Teste de Regra Condicional: Pessoa jurídica exige obrigatoriamente um CNPJ.
   it('rejeita pessoa jurídica sem cnpj', () => {
      expect(() =>
         validatePessoaPayload({
            tipo: 'juridica',
            nome: 'Empresa X',
         }),
      ).to.throw('cnpj é obrigatório')
   })

   // Teste de Conflito de Dados: Verifica se o sistema impede o envio de dados de pessoa física em um cadastro jurídico.
   it('rejeita cpf em pessoa jurídica', () => {
      expect(() =>
         validatePessoaPayload({
            tipo: 'juridica',
            nome: 'Empresa X',
            cnpj: '04.252.011/0001-10',
            cpf: '529.982.247-25', // Este campo é proibido para o tipo 'juridica'.
         }),
      ).to.throw('cpf não deve ser informado para pessoa jurídica')
   })

   // Teste de Algoritmo de CNPJ: Garante que CNPJs inválidos sejam barrados pelo validador.
   it('rejeita cnpj inválido', () => {
      expect(() =>
         validatePessoaPayload({
            tipo: 'juridica',
            nome: 'Empresa X',
            cnpj: '12.345.678/0001-90', // CNPJ inválido conforme o cálculo dos dígitos verificadores.
         }),
      ).to.throw('cnpj inválido')
   })
})
