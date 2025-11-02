import { ClientValidator } from "../validators/client.validator.js";

export class ClientService{
  constructor(clientRepository, userRepository) {
    this.clientRepository = clientRepository;
    this.userRepository = userRepository;
  }

  async get(clientId){
    const validator = new ClientValidator(this.userRepository, this.clientRepository, {});
    try{
      const errors = await validator.validateGet(clientId);
      if (errors.length > 0) return { errors };

      const client = await this.clientRepository.findById(clientId);
      return { client };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async list() {
    try{
      const clients = await this.clientRepository.findAll();
      return { clients }; 
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async create(dataForm){
    try{
      const clientValidator = new ClientValidator(this.userRepository, this.clientRepository, dataForm);
      const errors = await clientValidator.validateCreate();
      if (errors.length > 0) return { errors };

      const newClient = await this.clientRepository.create(dataForm);
      return { client: newClient };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async update(clientId, dataForm){
    const clientValidator = new ClientValidator(this.userRepository, this.clientRepository, dataForm);
    try{
      const errors = await clientValidator.validateUptade(clientId);
      if (errors.length > 0) return { errors };

      const updatedClient = await this.clientRepository.update(clientId, dataForm);
      return { client: updatedClient };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async restore(clientID){
    const clientValidator = new ClientValidator({}, this.clientRepository);
    try{
      const errors = await clientValidator.validateRestore(clientID);
      if (errors.length > 0) return { errors };
      const client = await this.clientRepository.findById(clientID);

      const clientRestored = await this.clientRepository.restore(clientID);
      await this.userRepository.restore(client.userId);
      
      return { client: clientRestored };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async delete(clientID){
    const clientValidator = new ClientValidator({}, this.clientRepository);
    try{
      const errors = await clientValidator.validateDelete(clientID);
      if (errors.length > 0) return { errors };
      const client = await this.clientRepository.findById(clientID);
      await this.clientRepository.softDelete(clientID);
      await this.userRepository.softDelete(client.userId);
      return {};
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async findByDocument(document){
    const clientValidator = new ClientValidator({}, this.clientRepository);
    try{
      const errors = await clientValidator.validateFindByDocument(document);
      if (errors && errors.length > 0) return { errors };

      const client = await this.clientRepository.findByDocument(document);
      if(!client) return { errors: [{ error: "Client not found" }]};
      return { client };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}