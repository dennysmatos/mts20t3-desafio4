// Importação da função de fábrica (createApp) definida no arquivo principal da aplicação.
// Este arquivo é responsável por configurar rotas, middlewares e serviços.
const { createApp } = require('./app')

// Inicializa a instância da aplicação Express chamando a função de fábrica.
const app = createApp()

// Define a porta onde o servidor irá rodar.
// Ele tenta ler a variável de ambiente 'PORT' (comum em servidores de produção como Heroku/Render)
// ou assume o valor padrão 3000 para desenvolvimento local.
const PORT = process.env.PORT || 3000

/**
 * Verificação de Execução Direta:
 * 'require.main === module' verifica se este arquivo está sendo executado diretamente
 * pelo comando 'node src/server.js'.
 * * Se o arquivo for apenas importado (como em arquivos de testes automatizados),
 * o servidor NÃO iniciará automaticamente na porta, evitando conflitos de porta ocupada.
 */
if (require.main === module) {
   // Inicia o servidor e começa a "escutar" as requisições na porta definida.
   app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
}

// Exporta a instância 'app' para permitir que ferramentas de teste (como Supertest)
// consigam subir o servidor programaticamente durante as suítes de teste.
module.exports = app
