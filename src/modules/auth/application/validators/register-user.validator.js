import { CPF } from "../../domain/value-objects/cpf.vo.js";
import { CNPJ } from "../../domain/value-objects/cnpj.vo.js";
import { Email } from "../../domain/value-objects/email.vo.js";

export class RegisterUserValidator {
  static validate(data) {
    const errors = [];

    const { email, name, password, role, phone, document, documentType, address } = data || {};

    if (!email) errors.push("Email é obrigatório");
    if (!name) errors.push("Nome é obrigatório");
    if (!password) errors.push("Senha é obrigatório");
    if (!role) errors.push("Role é obrigatório");

    if (email) {
      try {
        new Email(email);
      } catch (err) {
        errors.push(err.message);
      }
    }

    if (role === "CLIENT") {
      if (!phone) errors.push("Telefone é obrigatório para cliente");
      if (!document) errors.push("Documento é obrigatório para cliente");
      if (!address) errors.push("Endereço é obrigatório para cliente");

      if (document) {
        try {
          if (documentType == "CPF") {
            new CPF(document);
          } else if (documentType == "CNPJ") {
            new CNPJ(document);
          } else {
            errors.push("Tipo de documento inválido. Use 'CPF' ou 'CNPJ'.");
          }
        } catch (err) {
          errors.push(err.message);
        }
      }
    }

    return errors;
  }
}
