const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/index");

let token;
let createdId;

describe("API de Pessoas (apenas admin)", () => {
  before(async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ username: "admin", password: "admin123" });
    token = res.body.token;
  });

  it("recusa requisições sem token", async () => {
    const res = await request(app).get("/pessoas");
    expect(res.status).to.equal(401);
  });

  it("cria uma pessoa física", async () => {
    const res = await request(app)
      .post("/pessoas")
      .set("Authorization", `Bearer ${token}`)
      .send({
        tipo: "fisica",
        nome: "Joao",
        cpf: "123.456.789-00",
        email: "joao@example.com",
      });
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property("id");
    createdId = res.body.id;
  });

  it("lista pessoas", async () => {
    const res = await request(app)
      .get("/pessoas")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an("array");
    expect(res.body.length).to.be.greaterThan(0);
  });

  it("retorna uma pessoa por id", async () => {
    const res = await request(app)
      .get(`/pessoas/${createdId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("id", createdId);
  });

  it("atualiza pessoa", async () => {
    const res = await request(app)
      .put(`/pessoas/${createdId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Joao Atualizado" });
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("nome", "Joao Atualizado");
  });

  it("remove pessoa", async () => {
    const res = await request(app)
      .delete(`/pessoas/${createdId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).to.equal(204);
  });
});
