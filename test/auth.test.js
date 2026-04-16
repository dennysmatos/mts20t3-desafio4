const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/index");

describe("Autenticação", () => {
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
});
