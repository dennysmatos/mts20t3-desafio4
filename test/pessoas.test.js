// Importação do supertest para realizar requisições HTTP simuladas na API.
const request = require('supertest')
// Importação do Chai para realizar as asserções de teste (expectativas).
const { expect } = require('chai')
// Importação do jsonwebtoken para gerar tokens manualmente em cenários específicos de teste.
const jwt = require('jsonwebtoken')
// Importação do helper que constrói a aplicação com dependências isoladas (em memória).
const { buildTestApp } = require('./helpers/app')
// Importação da chave secreta para assinar tokens durante os testes.
const { JWT_SECRET } = require('../src/config/auth')

// Variáveis globais ao bloco de teste para armazenar o token de acesso e o ID do registro criado.
let token
let createdId

describe('API de Pessoas (apenas admin)', () => {
   let app

   /**
    * Executa antes de cada teste ('it').
    * Reinicia a aplicação e realiza login para obter um token de administrador válido.
    */
   beforeEach(async () => {
      ;({ app } = buildTestApp())
      const res = await request(app)
         .post('/auth/login')
         .send({ username: 'admin', password: 'admin123' })

      token = res.body.token
      createdId = undefined // Reseta o ID para garantir que um teste não use lixo de outro.
   })

   /**
    * Função auxiliar para evitar repetição de código ao criar uma pessoa física nos testes.
    */
   async function criarPessoa() {
      const response = await request(app)
         .post('/pessoas')
         .set('Authorization', `Bearer ${token}`) // Envia o token no cabeçalho.
         .send({
            tipo: 'fisica',
            nome: 'Joao',
            cpf: '529.982.247-25',
            email: 'joao@example.com',
         })

      createdId = response.body.id
      return response
   }

   // --- Testes de Segurança e Autenticação ---

   it('recusa requisições sem token', async () => {
      const res = await request(app).get('/pessoas')
      // 401 Unauthorized: Indica que a autenticação é obrigatória e não foi fornecida.
      expect(res.status).to.equal(401)
   })

   it('retorna 403 para token sem perfil admin', async () => {
      // Cria um token válido, mas com a role 'viewer' em vez de 'admin'.
      const nonAdminToken = jwt.sign(
         { username: 'guest', role: 'viewer' },
         JWT_SECRET,
         { expiresIn: '2h' },
      )

      const res = await request(app)
         .get('/pessoas')
         .set('Authorization', `Bearer ${nonAdminToken}`)

      // 403 Forbidden: O usuário está autenticado, mas não tem permissão para este recurso.
      expect(res.status).to.equal(403)
   })

   // --- Testes de Criação (POST) e Validação ---

   it('cria uma pessoa física', async () => {
      const res = await criarPessoa()
      // 201 Created: Sucesso na criação de um novo recurso.
      expect(res.status).to.equal(201)
      expect(res.body).to.have.property('id')
   })

   it('recusa pessoa física sem cpf', async () => {
      const res = await request(app)
         .post('/pessoas')
         .set('Authorization', `Bearer ${token}`)
         .send({ tipo: 'fisica', nome: 'Joao' })

      // 400 Bad Request: Erro de validação nos dados enviados pelo cliente.
      expect(res.status).to.equal(400)
      expect(res.body.error).to.equal('cpf é obrigatório')
   })

   it('recusa pessoa física com cnpj informado', async () => {
      const res = await request(app)
         .post('/pessoas')
         .set('Authorization', `Bearer ${token}`)
         .send({
            tipo: 'fisica',
            nome: 'Joao',
            cpf: '529.982.247-25',
            cnpj: '04.252.011/0001-10', // Campo proibido para tipo 'fisica'.
         })

      expect(res.status).to.equal(400)
      expect(res.body.error).to.equal(
         'cnpj não deve ser informado para pessoa física',
      )
   })

   it('recusa pessoa jurídica sem cnpj', async () => {
      const res = await request(app)
         .post('/pessoas')
         .set('Authorization', `Bearer ${token}`)
         .send({ tipo: 'juridica', nome: 'Empresa X' })

      expect(res.status).to.equal(400)
      expect(res.body.error).to.equal('cnpj é obrigatório')
   })

   it('recusa pessoa física com cpf inválido', async () => {
      const res = await request(app)
         .post('/pessoas')
         .set('Authorization', `Bearer ${token}`)
         .send({ tipo: 'fisica', nome: 'Joao', cpf: '123.456.789-00' })

      expect(res.status).to.equal(400)
      expect(res.body.error).to.equal('cpf inválido')
   })

   it('recusa tipo de pessoa inválido', async () => {
      const res = await request(app)
         .post('/pessoas')
         .set('Authorization', `Bearer ${token}`)
         .send({ tipo: 'alien', nome: 'Invalido' })

      expect(res.status).to.equal(400)
      expect(res.body.error).to.equal('tipo de pessoa inválido')
   })

   // --- Testes de Leitura (GET) ---

   it('lista pessoas', async () => {
      await criarPessoa() // Garante que existe ao menos um registro.

      const res = await request(app)
         .get('/pessoas')
         .set('Authorization', `Bearer ${token}`)

      expect(res.status).to.equal(200)
      expect(res.body).to.be.an('array')
      expect(res.body.length).to.be.greaterThan(0)
   })

   it('retorna uma pessoa por id', async () => {
      await criarPessoa()

      const res = await request(app)
         .get(`/pessoas/${createdId}`)
         .set('Authorization', `Bearer ${token}`)

      expect(res.status).to.equal(200)
      expect(res.body).to.have.property('id', createdId)
   })

   it('retorna 404 ao consultar pessoa inexistente', async () => {
      const res = await request(app)
         .get('/pessoas/inexistente')
         .set('Authorization', `Bearer ${token}`)

      // 404 Not Found: O ID pesquisado não existe no banco/memória.
      expect(res.status).to.equal(404)
   })

   // --- Testes de Atualização (PUT) e Remoção (DELETE) ---

   it('atualiza pessoa', async () => {
      await criarPessoa()

      const res = await request(app)
         .put(`/pessoas/${createdId}`)
         .set('Authorization', `Bearer ${token}`)
         .send({ nome: 'Joao Atualizado' })

      expect(res.status).to.equal(200)
      expect(res.body).to.have.property('nome', 'Joao Atualizado')
   })

   it('remove pessoa', async () => {
      await criarPessoa()

      const res = await request(app)
         .delete(`/pessoas/${createdId}`)
         .set('Authorization', `Bearer ${token}`)

      // 204 No Content: Sucesso na deleção, não há corpo para retornar.
      expect(res.status).to.equal(204)
   })

   it('retorna 404 ao remover pessoa inexistente', async () => {
      const res = await request(app)
         .delete('/pessoas/inexistente')
         .set('Authorization', `Bearer ${token}`)

      expect(res.status).to.equal(404)
      expect(res.body.error).to.equal('não encontrado')
   })
})
