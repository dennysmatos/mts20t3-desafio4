// Definição de um objeto constante que armazena as credenciais de acesso do administrador.
// Em um sistema real, esses dados viriam de um banco de dados criptografado.
const ADMIN_USER = { username: 'admin', password: 'admin123' }

// Definição da chave secreta utilizada para assinar e validar os tokens JWT (JSON Web Tokens).
// O operador '||' (OR) define um valor padrão de fallback ('dev-secret-admin-token')
// caso a variável de ambiente 'JWT_SECRET' não esteja configurada no sistema.
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-admin-token'

// Define o tempo de vida do token gerado.
// O valor '2h' indica que, após duas horas da sua criação, o token expirará e o usuário precisará logar novamente.
const TOKEN_EXPIRATION = '2h'

// Exportação das constantes como um módulo CommonJS.
// Isso permite que outros arquivos do projeto utilizem essas configurações via 'require()'.
module.exports = {
   ADMIN_USER,
   JWT_SECRET,
   TOKEN_EXPIRATION,
}
