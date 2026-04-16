const request = require("supertest");
const { expect } = require("chai");
const { buildTestApp } = require("./helpers/app");

describe("Autenticação", () => {
  let app;

  beforeEach(() => {
    ({ app } = buildTestApp());
  });

  it("retorna token para credenciais válidas do admin", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ username: "admin", password: "admin123" });
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property("token");
  });

  it("recusa credenciais inválidas", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ username: "admin", password: "wrong" });
    expect(res.status).to.equal(401);
  });

  it("expõe a documentação Swagger", async () => {
    const res = await request(app).get("/docs/");
    expect(res.status).to.equal(200);
    expect(res.text).to.include("Swagger UI");
  });
});
