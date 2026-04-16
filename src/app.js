const express = require("express");
const bodyParser = require("body-parser");
const swaggerUi = require("swagger-ui-express");
const authRouter = require("./routes/auth");
const { createPessoasRouter } = require("./routes/pessoas");
const { InMemoryPessoasRepository } = require("./repositories/in-memory-pessoas-repository");
const { PessoasService } = require("./services/pessoas-service");
const openapi = require("./resources/openapi.json");

function createApp(dependencies = {}) {
  const pessoasRepository =
    dependencies.pessoasRepository || new InMemoryPessoasRepository();
  const pessoasService =
    dependencies.pessoasService || new PessoasService(pessoasRepository);

  const app = express();
  app.use(bodyParser.json());

  app.use("/auth", authRouter);
  app.use("/pessoas", createPessoasRouter({ pessoasService }));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

  app.use((err, req, res, next) => {
    if (res.headersSent) {
      return next(err);
    }

    if (!err.status && process.env.NODE_ENV !== "test") {
      console.error(err);
    }

    return res
      .status(err.status || 500)
      .json({ error: err.message || "erro interno" });
  });

  return app;
}

module.exports = { createApp };
