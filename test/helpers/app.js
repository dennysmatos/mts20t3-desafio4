const { createApp } = require("../../src/app");
const { InMemoryPessoasRepository } = require("../../src/repositories/in-memory-pessoas-repository");
const { PessoasService } = require("../../src/services/pessoas-service");

function buildTestApp() {
  const pessoasRepository = new InMemoryPessoasRepository();
  const pessoasService = new PessoasService(pessoasRepository);
  const app = createApp({ pessoasRepository, pessoasService });

  return {
    app,
    pessoasRepository,
    pessoasService,
  };
}

module.exports = { buildTestApp };
