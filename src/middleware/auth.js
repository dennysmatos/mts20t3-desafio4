// Importação da biblioteca 'jsonwebtoken', utilizada para criar e validar tokens JWT.
const jwt = require('jsonwebtoken')

// Importação da chave secreta (JWT_SECRET) necessária para descriptografar e validar a assinatura do token.
const { JWT_SECRET } = require('../config/auth')

/**
 * Middleware para restringir o acesso apenas a usuários com perfil de administrador.
 * Em Node.js/Express, middlewares recebem (req, res, next) e decidem se a requisição prossegue.
 */
function requireAdmin(req, res, next) {
   // Busca o valor do cabeçalho 'Authorization'. Caso não exista, define como uma string vazia para evitar erros.
   const authHeader = req.headers['authorization'] || ''

   // Utiliza uma Expressão Regular (Regex) para verificar se o valor segue o padrão 'Bearer <token>'.
   // O sufixo 'i' torna a busca insensível a maiúsculas/minúsculas.
   const match = authHeader.match(/^Bearer (.+)$/i)

   // Se o formato não for um "Bearer Token", retorna erro 401 (Não Autorizado) imediatamente.
   if (!match)
      return res
         .status(401)
         .json({ error: 'cabeçalho de autorização ausente ou inválido' })

   // Extrai apenas o token da string capturada pela Regex (o grupo 1 do parêntese).
   const token = match[1]

   try {
      // Tenta verificar a autenticidade do token. Se foi alterado ou expirou, o 'jwt.verify' lançará um erro.
      const payload = jwt.verify(token, JWT_SECRET)

      // Verifica se a propriedade 'role' (papel/função) dentro do token é diferente de 'admin'.
      // Se não for admin, retorna erro 403 (Proibido/Sem permissão de acesso).
      if (payload.role !== 'admin')
         return res.status(403).json({ error: 'proibido' })

      // Se o usuário for admin, injetamos os dados decodificados (payload) dentro do objeto 'req'.
      // Isso permite que as próximas funções na rota saibam quem é o usuário logado.
      req.user = payload

      // Chama a função 'next()', autorizando o Express a seguir para a próxima função da rota.
      next()
   } catch (err) {
      // Caso o 'jwt.verify' falhe (token inválido, expirado ou assinatura errada), entra no catch.
      return res.status(401).json({ error: 'token inválido' })
   }
}

// Exporta o middleware para ser utilizado na proteção de rotas específicas no arquivo de rotas.
module.exports = { requireAdmin }
