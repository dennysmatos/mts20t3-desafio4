// Importação do framework Express para gerenciamento de rotas e requisições HTTP.
const express = require('express')

// Importação da biblioteca jsonwebtoken para a criação de tokens de autenticação seguros.
const jwt = require('jsonwebtoken')

// Importação das configurações de autenticação (credenciais do admin, chave secreta e tempo de expiração).
// O uso de desestruturação { } permite extrair apenas as variáveis necessárias do arquivo de configuração.
const { ADMIN_USER, JWT_SECRET, TOKEN_EXPIRATION } = require('../config/auth')

// Inicialização do roteador do Express.
// O Router permite agrupar rotas em arquivos separados para manter o código organizado.
const router = express.Router()

/**
 * Rota POST para realizar o login do administrador.
 * Endpoint: /login
 */
router.post('/login', (req, res) => {
   // Extração das propriedades 'username' e 'password' do corpo da requisição (body).
   // O middleware express.json() deve estar configurado no arquivo principal para que req.body funcione.
   const { username, password } = req.body

   // Comparação das credenciais enviadas pelo usuário com as credenciais salvas na configuração.
   // O operador '&&' (E lógico) garante que ambos, usuário e senha, devem estar corretos.
   if (username === ADMIN_USER.username && password === ADMIN_USER.password) {
      // Geração do token JWT caso as credenciais sejam válidas.
      // 1º argumento (Payload): Dados que queremos guardar dentro do token (username e cargo/role).
      // 2º argumento (Secret): A chave privada que assina o token e garante sua integridade.
      // 3º argumento (Options): Configurações adicionais, como o tempo para o token expirar.
      const token = jwt.sign({ username, role: 'admin' }, JWT_SECRET, {
         expiresIn: TOKEN_EXPIRATION,
      })

      // Retorna o token gerado em formato JSON para o cliente.
      // O cliente deverá guardar esse token (geralmente no LocalStorage ou Cookies) para requisições futuras.
      return res.json({ token })
   }

   // Caso as credenciais não batam, retorna o status HTTP 401 (Unauthorized).
   // É uma boa prática de segurança retornar uma mensagem genérica como "credenciais inválidas".
   return res.status(401).json({ error: 'credenciais inválidas' })
})

// Exporta o roteador para que ele possa ser "montado" (app.use) no arquivo principal do servidor (ex: app.js).
module.exports = router
