import { CPF } from '../../domain/value-objects/cpf.vo.js';
import { CNPJ } from '../../domain/value-objects/cnpj.vo.js';
import { UserValidator } from '../../../../identity/auth/application/validators/user.validator.js';

export class ClientValidator{
  constructor(userRepository, clientRepository, data){
    this.userRepository = userRepository;
    this.clientRepository = clientRepository;
    this.data = data || {};
    this.errors = [];
  }

  async validateBase() {
    const { phone, document, documentType, user } = this.data;

    if (!phone) this.errors.push("Telefone é obrigatório");
    if (!document) this.errors.push("Documento é obrigatório");
    if (!documentType) this.errors.push("Tipo de documento é obrigatório");
    if (!user) this.errors.push("Dados do usuário são obrigatórios");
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
    
    const { document, documentType, user } = this.data;

    if (user) {
      const userData = { ...user, role: 'CLIENT' };
      const userValidator = new UserValidator(this.userRepository, userData);
      const userErrors = await userValidator.validateCreate();
      
      if (userErrors.length > 0) {
        this.errors.push(...userErrors);
      }
    }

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
    await this.validateUserFields();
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

  async validateUserFields(){
    const { name, email, password} = this.data
    if(name || email || password) this.errors.push("Dados de usuário informados, por favor, utilize a rota adequada.")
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