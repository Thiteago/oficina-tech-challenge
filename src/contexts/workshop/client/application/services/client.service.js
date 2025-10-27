import { UserRepository } from "../../../../identity/auth/infra/prisma/user.repository.js";
import { ClientRepository } from "../../infra/prisma/client.repository.js";
import { ClientValidator } from "../validators/client.validator.js";

const clientRepository = new ClientRepository();
const userRepository = new UserRepository();

export class ClientService{
  static async get(clientId){
    const validator = new ClientValidator({}, clientRepository);
    try{
      const errors = await validator.validateGet(clientId);
      if (errors.length > 0) return { errors };

      const client = await clientRepository.findById(clientId);
      return { client };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  static async list() {
    const clients = await clientRepository.findAll();
    return { clients };
  }

  static async create(dataForm){
    const clientValidator = new ClientValidator(userRepository, clientRepository, dataForm);
    try{
      const errors = await clientValidator.validateCreate();
      if (errors.length > 0) return { errors };

      const newClient = await clientRepository.create(dataForm);
      return { client: newClient };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  static async update(clientId, dataForm){
    const clientValidator = new ClientValidator(userRepository, clientRepository, dataForm);
    try{
      const errors = await clientValidator.validateUptade(clientId);
      if (errors.length > 0) return { errors };

      const updatedClient = await clientRepository.update(clientId, dataForm);
      return { client: updatedClient };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  static async restore(clientID){
    const clientValidator = new ClientValidator({}, clientRepository);
    try{
      const errors = await clientValidator.validateRestore(clientID);
      if (errors.length > 0) return { errors };
      const client = await clientRepository.findById(clientID);

      const clientRestored = await clientRepository.restore(clientID);
      await userRepository.restore(client.userId);
      
      return { client: clientRestored };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  static async delete(clientID){
    const clientValidator = new ClientValidator({}, clientRepository);
    try{
      const errors = await clientValidator.validateDelete(clientID);
      if (errors.length > 0) return { errors };
      const client = await clientRepository.findById(clientID);
      await clientRepository.softDelete(clientID);
      await userRepository.softDelete(client.userId);
      return {};
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  static async findByDocument(document){
    const clientValidator = new ClientValidator({}, clientRepository);
    try{
      const errors = await clientValidator.validateFindByDocument(document);
      if (errors && errors.length > 0) return { errors };

      const client = await clientRepository.findByDocument(document);
      if(!client) return { errors: [{ error: "Client not found" }]};
      return { client };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}