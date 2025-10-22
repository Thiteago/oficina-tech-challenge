import { CPF } from '../../domain/value-objects/cpf.vo.js';
import { CNPJ } from '../../domain/value-objects/cnpj.vo.js';

export class ClientValidator{
  constructor(userRepository, clientRepository, data){
    this.userRepository = userRepository;
    this.clientRepository = clientRepository;
    this.data = data || {};
    this.errors = [];
  }

  async validateBase() {
    const { phone, document, documentType, userId } = this.data;

    if (!phone) this.errors.push("Telefone é obrigatório");
    if (!document) this.errors.push("Documento é obrigatório");
    if (!documentType) this.errors.push("Tipo de documento é obrigatório");
    if (!userId) this.errors.push("ID do usuário é obrigatório");

    if (userId) {
      const existingUser = await this.userRepository.findById(userId);
      if (!existingUser) this.errors.push("Usuário não encontrado");
      if (existingUser && existingUser.status === 'INACTIVE') {
        this.errors.push("Usuário está inativo");
      }
      if (existingUser && existingUser.client) {
        this.errors.push("Usuário já está associado a um cliente");
      }
    }
    return this.errors;
  }

  async validateGet(id){
    if (!id) {
      this.errors.push("ID do Client é obrigatório");
      return this.errors;
    }

    const client = await this.clientRepository.findById(id);
    if (!client) {
      this.errors.push("Client não encontrado");
      return this.errors;
    }

    return this.errors;
  }

  async validateCreate() {
    await this.validateBase();
    if (this.errors.length > 0) return this.errors;

    const { document, documentType } = this.data;

    if (document && documentType) {
      const clientWithSameDocument = await this.clientRepository.findByDocumentAndType(document, documentType);
      if (clientWithSameDocument) this.errors.push("Documento já está em uso");

      try {
        if (documentType === 'CPF') {
          new CPF(document);
        } else if (documentType === 'CNPJ') {
          new CNPJ(document);
        } else {
          this.errors.push("Tipo de documento inválido");
        }
      } catch (err) {
        this.errors.push(err.message);
      }
    }
    return this.errors;
  }

  async validateUptade(clientId) {
    await this.validateGet(clientId);
    if (this.errors.length > 0) return this.errors;

    const client = await this.clientRepository.findById(clientId);

    if (client.userId) {
      const existingUser = await this.userRepository.findById(client.userId);
      if (!existingUser) this.errors.push("Usuário não encontrado");
    }

    const { document, documentType } = this.data;

    if (document && documentType) {
      const clientWithSameDocument = await this.clientRepository.findByDocumentAndType(document, documentType);
      if (clientWithSameDocument && clientWithSameDocument.id !== clientId) {
        this.errors.push("Documento já está em uso");
      }

      try {
        if (documentType === 'CPF') {
          new CPF(document);
        } else if (documentType === 'CNPJ') {
          new CNPJ(document);
        } else {
          this.errors.push("Tipo de documento inválido");
        }
      } catch (err) {
        this.errors.push(err.message);
      }
    }
    return this.errors;
  }

  async validateRestore(id) {
    const client = await this.clientRepository.findById(id);
    if (!client) {
      this.errors.push('Cliente não encontrado');
    } else if (!client.deletedAt) {
      this.errors.push('Cliente não está deletado');
    }
    return this.errors;
  }

  async validateDelete(id) {
    const client = await this.clientRepository.findById(id);
    if (!client) {
      this.errors.push('Cliente não encontrado');
    }

    if(client){
      if(client.deletedAt || client.user.status === 'INACTIVE'){
        this.errors.push('Cliente já está inativo');
      }
    }

    return this.errors;
  }

  async validateFindByDocument(document){
    if (!document) {
      this.errors.push("Documento é obrigatório");
      return this.errors;
    }
    return this.errors;
  }

}