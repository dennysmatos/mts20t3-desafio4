// Importação do 'supertest', uma biblioteca que permite simular requisições HTTP (GET, POST, etc.)
// contra a API sem a necessidade de subir o servidor em uma porta real.
const request = require('supertest')

// Importação da biblioteca de asserção Chai para validar os resultados dos testes.
const { expect } = require('chai')

// Importação do 'helper' buildTestApp, que nos fornece uma instância limpa da aplicação
// e suas dependências (serviços e repositórios) para cada teste.
const { buildTestApp } = require('./helpers/app')

// Bloco 'describe' para agrupar os testes de integração relacionados à Autenticação e Infraestrutura.
describe('Autenticação', () => {
   // Variável local que armazenará a instância do Express.
   let app

   /**
    * O hook 'beforeEach' garante que cada caso de teste ('it') rode de forma isolada.
    * Ele reconstrói a aplicação do zero antes de cada teste, limpando estados anteriores.
    */
   beforeEach(() => {
      // Destruturação para capturar apenas a propriedade 'app' retornada pelo helper.
      ;({ app } = buildTestApp())
   })

   // Teste de Login com sucesso: Verifica se o endpoint de login gera um token JWT válido.
   it('retorna token para credenciais válidas do admin', async () => {
      // Ação: Realiza uma requisição POST assíncrona enviando o JSON com usuário e senha corretos.
      const res = await request(app)
         .post('/auth/login')
         .send({ username: 'admin', password: 'admin123' })

      // Asserção: Verifica se o servidor respondeu com status HTTP 200 (Sucesso).
      expect(res.status).to.equal(200)

      // Asserção: Verifica se o corpo da resposta possui a propriedade "token".
      expect(res.body).to.have.property('token')
   })

   // Teste de Login com falha: Garante que senhas incorretas sejam barradas.
   it('recusa credenciais inválidas', async () => {
      // Ação: Envia uma senha propositalmente errada ("wrong").
      const res = await request(app)
         .post('/auth/login')
         .send({ username: 'admin', password: 'wrong' })

      // Asserção: Verifica se o servidor bloqueou o acesso com status HTTP 401 (Unauthorized).
      expect(res.status).to.equal(401)
   })

   // Teste de Documentação: Verifica se o middleware do Swagger UI está configurado e acessível.
   it('expõe a documentação Swagger', async () => {
      // Ação: Realiza um GET no endpoint da documentação.
      const res = await request(app).get('/docs/')

      // Asserção: Verifica se a página carregou com sucesso (status 200).
      expect(res.status).to.equal(200)

      // Asserção: Verifica se o conteúdo retornado (HTML) contém o texto identificador do Swagger UI.
      // Isso prova que a rota não está apenas ativa, mas servindo a interface correta.
      expect(res.text).to.include('Swagger UI')
   })
})
