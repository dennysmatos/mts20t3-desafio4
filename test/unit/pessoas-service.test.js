const { expect } = require("chai");
const { InMemoryPessoasRepository } = require("../../src/repositories/in-memory-pessoas-repository");
const { PessoasService } = require("../../src/services/pessoas-service");

describe("PessoasService", () => {
  let service;

  beforeEach(() => {
    service = new PessoasService(new InMemoryPessoasRepository());
  });

  it("cria pessoa com id gerado", () => {
    const result = service.create({
      tipo: "fisica",
      nome: "Carlos",
      cpf: "123.456.789-00",
    });

    expect(result).to.include({
      tipo: "fisica",
      nome: "Carlos",
      cpf: "123.456.789-00",
    });
    expect(result.id).to.be.a("string");
  });

  it("atualiza mantendo id original", () => {
    const created = service.create({
      tipo: "juridica",
      nome: "Empresa Base",
      cnpj: "12.345.678/0001-90",
    });

    const updated = service.update(created.id, {
      nome: "Empresa Atualizada",
    });

    expect(updated.id).to.equal(created.id);
    expect(updated.nome).to.equal("Empresa Atualizada");
    expect(updated.cnpj).to.equal("12.345.678/0001-90");
  });

  it("lança erro ao buscar id inexistente", () => {
    expect(() => service.getById("missing")).to.throw("não encontrado");
  });
});
