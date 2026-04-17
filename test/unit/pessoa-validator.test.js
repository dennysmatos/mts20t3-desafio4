const { expect } = require("chai");
const { validatePessoaPayload } = require("../../src/validators/pessoa-validator");

describe("Pessoa validator", () => {
  it("aceita pessoa física válida", () => {
    expect(() =>
      validatePessoaPayload({
        tipo: "fisica",
        nome: "Maria",
        cpf: "529.982.247-25",
        email: "maria@example.com",
      }),
    ).to.not.throw();
  });

  it("rejeita payload sem nome", () => {
    expect(() =>
      validatePessoaPayload({
        tipo: "fisica",
        cpf: "529.982.247-25",
      }),
    ).to.throw("nome é obrigatório");
  });

  it("rejeita cpf inválido", () => {
    expect(() =>
      validatePessoaPayload({
        tipo: "fisica",
        nome: "Maria",
        cpf: "123.456.789-00",
      }),
    ).to.throw("cpf inválido");
  });

  it("rejeita pessoa jurídica sem cnpj", () => {
    expect(() =>
      validatePessoaPayload({
        tipo: "juridica",
        nome: "Empresa X",
      }),
    ).to.throw("cnpj é obrigatório");
  });

  it("rejeita cpf em pessoa jurídica", () => {
    expect(() =>
      validatePessoaPayload({
        tipo: "juridica",
        nome: "Empresa X",
        cnpj: "04.252.011/0001-10",
        cpf: "529.982.247-25",
      }),
    ).to.throw("cpf não deve ser informado para pessoa jurídica");
  });

  it("rejeita cnpj inválido", () => {
    expect(() =>
      validatePessoaPayload({
        tipo: "juridica",
        nome: "Empresa X",
        cnpj: "12.345.678/0001-90",
      }),
    ).to.throw("cnpj inválido");
  });
});
