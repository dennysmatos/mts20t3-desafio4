// Importação da classe base do Mocha para execução programática dos testes.
const Mocha = require('mocha')

// Módulos nativos do Node.js para manipulação de caminhos de arquivos (path)
// e sistema de arquivos (fs - File System).
const path = require('path')
const fs = require('fs')

// Define a variável de ambiente para indicar que o código está rodando em modo de teste.
// Útil para bancos de dados ou logs que mudam o comportamento durante validações.
process.env.NODE_ENV = 'test'

// Instancia o executor do Mocha com uma configuração de tempo limite (timeout) de 5 segundos.
// Se um teste demorar mais que isso, ele será considerado uma falha por lentidão.
const mocha = new Mocha({ timeout: 5000 })

// Define o diretório raiz onde os arquivos de teste estão localizados.
// '__dirname' é o diretório atual do script; '..' sobe um nível e entra na pasta 'test'.
const rootDir = path.join(__dirname, '..', 'test')

/**
 * Função recursiva que varre pastas e subpastas em busca de arquivos de teste.
 * @param {string} dir - O caminho do diretório a ser explorado.
 */
function addTestFiles(dir) {
   // Lê o conteúdo do diretório de forma síncrona.
   // 'withFileTypes: true' permite identificar se o item é um arquivo ou pasta sem nova chamada.
   fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
      // Monta o caminho completo unindo o diretório atual com o nome do arquivo/pasta.
      const fullPath = path.join(dir, entry.name)

      // Se for um diretório, a função chama a si mesma (Recursividade) para entrar na subpasta.
      if (entry.isDirectory()) {
         addTestFiles(fullPath)
         return // Sai do loop atual para evitar processar a pasta como se fosse arquivo.
      }

      // Se for um arquivo e tiver a extensão '.js', ele é adicionado à fila de execução do Mocha.
      if (entry.isFile() && entry.name.endsWith('.js')) {
         mocha.addFile(fullPath)
      }
   })
}

// Inicia o processo de busca de arquivos a partir do diretório raiz definido.
addTestFiles(rootDir)

// Executa todos os arquivos de teste encontrados.
// O callback recebe o número de falhas encontradas durante a bateria de testes.
mocha.run((failures) => {
   // Define o código de saída do processo do Node.js.
   // Se houver falhas (failures > 0), sai com código 1 (erro), caso contrário 0 (sucesso).
   // Isso é fundamental para ferramentas de CI/CD (GitHub Actions) saberem se o teste passou.
   process.exitCode = failures ? 1 : 0

   // Exibe no console o resumo final da execução.
   console.log(`Testes finalizados. Falhas: ${failures}`)
})
