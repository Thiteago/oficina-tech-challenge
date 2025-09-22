import { CPF } from "../../domain/value-objects/cpf.vo.js";
import { CNPJ } from "../../domain/value-objects/cnpj.vo.js";
import { Email } from "../../domain/value-objects/email.vo.js";

export class RegisterUserValidator {
  static validate(data) {
    const errors = [];

    const { email, name, password, role, phone, document, documentType, address } = data || {};

    if (!email) errors.push("Email is required");
    if (!name) errors.push("Name is required");
    if (!password) errors.push("Password is required");
    if (!role) errors.push("Role is required");

    if (email) {
      try {
        new Email(email);
      } catch (err) {
        errors.push(err.message);
      }
    }

    if (role === "CLIENT") {
      if (!phone) errors.push("Phone is required for CLIENT");
      if (!document) errors.push("Document is required for CLIENT");
      if (!address) errors.push("Address is required for CLIENT");

      if (document) {
        try {
          if (documentType == "CPF") {
            new CPF(document);
          } else if (documentType == "CNPJ") {
            new CNPJ(document);
          } else {
            errors.push("Invalid document type");
          }
        } catch (err) {
          errors.push(err.message);
        }
      }
    }

    return errors;
  }
}
