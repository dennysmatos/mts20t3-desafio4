const request = require("supertest");
const { expect } = require("chai");
const jwt = require("jsonwebtoken");
const { buildTestApp } = require("./helpers/app");
const { JWT_SECRET } = require("../src/config/auth");

let token;
let createdId;

describe("API de Pessoas (apenas admin)", () => {
  let app;

  beforeEach(async () => {
    ({ app } = buildTestApp());
    const res = await request(app)
      .post("/auth/login")
      .send({ username: "admin", password: "admin123" });
    token = res.body.token;
    createdId = undefined;
  });

  async function criarPessoa() {
    const response = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "fisica",
        nome: "Joao",
        cpf: "529.982.247-25",
        email: "joao@example.com",
      });

    createdId = response.body.id;
    return response;
  }

  it("recusa requisições sem token", async () => {
    const res = await request(app).get("/pessoas");
    expect(res.status).to.equal(401);
  });

  it("cria uma pessoa física", async () => {
    const res = await criarPessoa();

    expect(res.status).to.equal(201);
    expect(res.body).to.have.property("id");
  });

  it("recusa pessoa física sem cpf", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "fisica",
        nome: "Joao",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("cpf é obrigatório");
  });

  it("recusa pessoa física com cnpj informado", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "fisica",
        nome: "Joao",
        cpf: "529.982.247-25",
        cnpj: "04.252.011/0001-10",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal(
      "cnpj não deve ser informado para pessoa física",
    );
  });

  it("recusa pessoa jurídica sem cnpj", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "juridica",
        nome: "Empresa X",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("cnpj é obrigatório");
  });

  it("recusa pessoa jurídica com cpf informado", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "juridica",
        nome: "Empresa X",
        cnpj: "04.252.011/0001-10",
        cpf: "529.982.247-25",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal(
      "cpf não deve ser informado para pessoa jurídica",
    );
  });

  it("recusa pessoa física com cpf inválido", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "fisica",
        nome: "Joao",
        cpf: "123.456.789-00",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("cpf inválido");
  });

  it("recusa pessoa jurídica com cnpj inválido", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "juridica",
        nome: "Empresa X",
        cnpj: "12.345.678/0001-90",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("cnpj inválido");
  });

  it("recusa tipo de pessoa inválido", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "alien",
        nome: "Invalido",
      });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("tipo de pessoa inválido");
  });

  it("recusa corpo inválido", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send([]);

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("corpo da requisição inválido");
  });

  it("lista pessoas", async () => {
    await criarPessoa();

    const res = await request(app)
      .get("/pessoas")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an("array");
    expect(res.body.length).to.be.greaterThan(0);
  });

  it("retorna uma pessoa por id", async () => {
    await criarPessoa();

    const res = await request(app)
      .get(`/pessoas/${createdId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("id", createdId);
  });

  it("atualiza pessoa", async () => {
    await criarPessoa();

    const res = await request(app)
      .put(`/pessoas/${createdId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Joao Atualizado" });
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("nome", "Joao Atualizado");
  });

  it("retorna 404 ao atualizar pessoa inexistente", async () => {
    const res = await request(app)
      .put("/pessoas/inexistente")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Nao Vai Atualizar" });

    expect(res.status).to.equal(404);
    expect(res.body.error).to.equal("não encontrado");
  });

  it("remove pessoa", async () => {
    await criarPessoa();

    const res = await request(app)
      .delete(`/pessoas/${createdId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).to.equal(204);
  });

  it("retorna 404 ao remover pessoa inexistente", async () => {
    const res = await request(app)
      .delete("/pessoas/inexistente")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).to.equal(404);
    expect(res.body.error).to.equal("não encontrado");
  });

  it("retorna 403 para token sem perfil admin", async () => {
    const nonAdminToken = jwt.sign(
      { username: "guest", role: "viewer" },
      JWT_SECRET,
      { expiresIn: "2h" },
    );

    const res = await request(app)
      .get("/pessoas")
      .set("Authorization", `Bearer ${nonAdminToken}`);

    expect(res.status).to.equal(403);
  });

  it("retorna 404 ao consultar pessoa inexistente", async () => {
    const res = await request(app)
      .get("/pessoas/inexistente")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).to.equal(404);
  });
});
