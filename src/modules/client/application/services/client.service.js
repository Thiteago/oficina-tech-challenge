import { UserRepository } from "../../../auth/infra/prisma/user.repository.js";
import { ClientRepository } from "../../infra/prisma/client.repository.js";
import { ClientValidator } from "../validators/client.validator.js";

export class UserService {
  constructor(){
    this.clientRepository = new ClientRepository();
    this.userRepository = new UserRepository();
    this.errors = [];
  }

  async get(clientId){
    const validator = new ClientValidator({} ,this.clientRepository);
    try{
      const errors = await validator.validateGet(clientId);
      if (errors.length > 0) {
        this.errors.push({ errors });
        return this.errors;
      }
      const client = await this.clientRepository.findById(clientId);
      
      return { client };
    }catch (error) {
      this.errors.push({ error: "Internal server error" })
      return this.errors;
    }
  }

  static async list() {
    const clients = await this.clientRepository.findAll();
    return { clients };
  }

  async create(dataForm){
    const clientValidator = new ClientValidator(this.userRepository, this.clientRepository, dataForm);
    try{
      const errors = await clientValidator.validateCreate();
      if (errors.length > 0) {
        this.errors.push({ errors });
        return this.errors;
      }

      const newClient = await this.clientRepository.create(dataForm);
      return { newClient };
    }catch (error) {
      this.errors.push({ error: "Internal server error" });
      return this.errors;
    }
  }

  async update(clientId, dataForm){
    const clientValidator = new ClientValidator(this.userRepository, this.clientRepository, dataForm);
    try{
      const errors = await clientValidator.validateUptade(clientId);
      if (errors.length > 0) {
        this.errors.push({ errors });
        return this.errors;
      }

      const updatedClient = await this.clientRepository.update(clientId, dataForm);
      return { updatedClient };
    }catch (error) {
      this.errors.push({ error: "Internal server error" });
      return this.errors;
    }
  }

  async restore(clientID){
    const clientValidator = new ClientValidator({}, this.clientRepository);
    try{
      const errors = await clientValidator.validateRestore(clientID);
      if (errors.length > 0) {
        this.errors.push({ errors });
        return this.errors;
      }

      const client = await this.clientRepository.restore(clientID);
      await this.userRepository.restore(clientID.userId);
      
      return {client};
    }catch (error) {
      this.errors.push({ error: "Internal server error" });
      return this.errors;
    }
  }

  async delete(clientID){
    const clientValidator = new ClientValidator({}, this.clientRepository);
    try{
      const errors = await clientValidator.validateDelete(clientID);
      if (errors.length > 0) {
        this.errors.push({ errors });
        return this.errors;
      }

      await this.clientRepository.softDelete(clientID);
      await this.userRepository.softDelete(clientID.userId);
      return {};
    }catch (error) {
      this.errors.push({ error: "Internal server error" });
      return this.errors;
    }
  }
}