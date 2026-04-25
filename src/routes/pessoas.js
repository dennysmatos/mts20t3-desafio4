// Importação do framework Express para criação das rotas HTTP.
const express = require('express')

// Importação do middleware de autorização que restringe o acesso apenas a administradores.
const { requireAdmin } = require('../middleware/auth')

/**
 * Factory Function (Função de Fábrica) que cria e configura o roteador de pessoas.
 * @param {Object} dependencies - Objeto contendo as dependências necessárias (Injeção de Dependência).
 * @param {Object} dependencies.pessoasService - O serviço que contém a lógica de negócio de pessoas.
 * @returns {Router} - Roteador do Express configurado.
 */
function createPessoasRouter({ pessoasService }) {
   // Inicializa uma nova instância de roteador do Express.
   const router = express.Router()

   /**
    * Rota POST / : Cria uma nova pessoa.
    * 'requireAdmin' é executado antes da função principal para validar o acesso.
    */
   router.post('/', requireAdmin, (req, res, next) => {
      try {
         // Chama o método de criação do serviço passando os dados vindos no corpo (body) da requisição.
         const created = pessoasService.create(req.body)
         // Retorna o status 201 (Created) e o objeto da pessoa criada em formato JSON.
         return res.status(201).json(created)
      } catch (error) {
         // 'next(error)' encaminha o erro para o middleware de erro global do Express.
         return next(error)
      }
   })

   /**
    * Rota GET / : Lista todas as pessoas cadastradas.
    */
   router.get('/', requireAdmin, (req, res) => {
      // Retorna a lista de pessoas processada pelo serviço com status 200 (OK) por padrão.
      return res.json(pessoasService.list())
   })

   /**
    * Rota GET /:id : Busca uma pessoa específica pelo ID fornecido na URL.
    */
   router.get('/:id', requireAdmin, (req, res, next) => {
      try {
         // 'req.params.id' captura o valor variável definido na rota como :id.
         return res.json(pessoasService.getById(req.params.id))
      } catch (error) {
         return next(error)
      }
   })

   /**
    * Rota PUT /:id : Atualiza os dados de uma pessoa existente.
    */
   router.put('/:id', requireAdmin, (req, res, next) => {
      try {
         // Passa o ID da URL e os novos dados do corpo da requisição para o serviço.
         return res.json(pessoasService.update(req.params.id, req.body))
      } catch (error) {
         return next(error)
      }
   })

   /**
    * Rota DELETE /:id : Remove uma pessoa do sistema.
    */
   router.delete('/:id', requireAdmin, (req, res, next) => {
      try {
         // Solicita a exclusão ao serviço baseando-se no ID.
         pessoasService.delete(req.params.id)
         // Retorna o status 204 (No Content), que indica que a operação foi um sucesso mas não há corpo na resposta.
         return res.status(204).send()
      } catch (error) {
         return next(error)
      }
   })

   // Retorna o roteador configurado para ser usado no arquivo principal do servidor.
   return router
}

// Exportação do módulo seguindo o padrão CommonJS.
module.exports = { createPessoasRouter }
