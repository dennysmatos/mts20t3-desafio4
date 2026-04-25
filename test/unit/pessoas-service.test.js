// Importação da biblioteca 'expect' do Chai para realizar asserções BDD (Behavior Driven Development).
const { expect } = require('chai')

// Importação das classes necessárias para compor o teste: o repositório em memória e o serviço de negócio.
const {
   InMemoryPessoasRepository,
} = require('../../src/repositories/in-memory-pessoas-repository')
const { PessoasService } = require('../../src/services/pessoas-service')

// Bloco 'describe' para agrupar os testes unitários do serviço 'PessoasService'.
describe('PessoasService', () => {
   // Declaração da variável 'service' no escopo do describe para que todos os testes 'it' tenham acesso.
   let service

   /**
    * O hook 'beforeEach' é executado antes de cada teste ('it') individual desta suíte.
    * Ele garante que cada teste comece com um serviço e um repositório novos e vazios,
    * evitando que dados de um teste interfiram no resultado de outro (Isolamento).
    */
   beforeEach(() => {
      // Instanciamos o serviço injetando um novo repositório em memória.
      service = new PessoasService(new InMemoryPessoasRepository())
   })

   // Teste de Criação: Verifica se o serviço gera um ID único e armazena os dados corretamente.
   it('cria pessoa com id gerado', () => {
      // Ação: Chama o método create com um payload válido.
      const result = service.create({
         tipo: 'fisica',
         nome: 'Carlos',
         cpf: '529.982.247-25',
      })

      // Asserção: Verifica se o objeto retornado contém as mesmas propriedades enviadas.
      expect(result).to.include({
         tipo: 'fisica',
         nome: 'Carlos',
         cpf: '529.982.247-25',
      })

      // Verifica se a propriedade 'id' foi criada e se ela é do tipo string (UUID).
      expect(result.id).to.be.a('string')
   })

   // Teste de Atualização: Garante que a atualização altera os dados, mas preserva a identidade (ID) do registro.
   it('atualiza mantendo id original', () => {
      // Passo 1: Cria um registro inicial.
      const created = service.create({
         tipo: 'juridica',
         nome: 'Empresa Base',
         cnpj: '04.252.011/0001-10',
      })

      // Passo 2: Tenta atualizar apenas o nome utilizando o ID gerado no Passo 1.
      const updated = service.update(created.id, {
         nome: 'Empresa Atualizada',
      })

      // Asserção: O ID deve ser idêntico ao original.
      expect(updated.id).to.equal(created.id)
      // O nome deve ser o novo valor.
      expect(updated.nome).to.equal('Empresa Atualizada')
      // O CNPJ deve ter sido mantido, pois não foi enviado no payload de atualização (Merge de dados).
      expect(updated.cnpj).to.equal('04.252.011/0001-10')
   })

   // Teste de Erro de Busca: Valida o comportamento do sistema quando um registro não existe.
   it('lança erro ao buscar id inexistente', () => {
      // Verifica se o serviço dispara a exceção correta ao receber um ID aleatório ("missing").
      expect(() => service.getById('missing')).to.throw('não encontrado')
   })

   // Teste de Integração com Validador: Garante que o serviço utiliza o validador antes de salvar.
   it('rejeita criação com cpf inválido', () => {
      // O teste espera que o código lance erro, pois o CPF enviado é matematicamente inválido.
      // Isso prova que a camada de Serviço está devidamente protegida pela camada de Validação.
      expect(() =>
         service.create({
            tipo: 'fisica',
            nome: 'Carlos',
            cpf: '123.456.789-00',
         }),
      ).to.throw('cpf inválido')
   })
})
