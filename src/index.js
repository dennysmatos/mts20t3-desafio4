const express = require("express");
const bodyParser = require("body-parser");
const pessoasRouter = require("./routes/pessoas");
const authRouter = require("./routes/auth");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./resources/openapi.json");

const app = express();
app.use(bodyParser.json());

app.use("/auth", authRouter);
app.use("/pessoas", pessoasRouter);

// Documentação Swagger
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "erro interno" });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
