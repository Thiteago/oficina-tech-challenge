import { ServiceValidator } from '../validators/service.validator.js';

export class ServicesService {
  constructor(serviceRepo, resourceRepo) {
    this.serviceRepository = serviceRepo;
    this.resourceRepository = resourceRepo;
  }

  async create(data) {
    try {
      const validator = new ServiceValidator(data, this.serviceRepository, this.resourceRepository);
      const errors = await validator.validateCreate();

      if (errors.length > 0) {
        return { errors };
      }

      const service = await this.serviceRepository.create(data);
      return { service };
    }catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async get(id) {
    try {
      const service = await this.serviceRepository.findById(id);
      if (!service) {
        return { errors: ['Serviço não encontrado'] };
      }
      return { service };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async list() {
    try {
      const services = await this.serviceRepository.findAll();
      return { services };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async update(id, data) {
    try {
      const validator = new ServiceValidator(data, this.serviceRepository, this.resourceRepository);
      const errors = await validator.validateUpdate(id);

      if (errors.length > 0) {
        return { errors };
      }

      const service = await this.serviceRepository.update(id, data);
      return { service };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async restore(id) {
    try {
      const validator = new ServiceValidator({}, this.serviceRepository, this.resourceRepository);
      const errors = await validator.validateRestore(id);

      if (errors.length > 0) {
        return { errors };
      }

      const service = await this.serviceRepository.restore(id);
      if (!service) {
        return { errors: ['Serviço não encontrado'] };
      }
      return { service };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    } 
  }

  async delete(id) {
    try {
      const validator = new ServiceValidator({}, this.serviceRepository, this.resourceRepository);
      const errors = await validator.validateDelete(id);

      if (errors.length > 0) {
        return { errors };
      }
      
      const result = await this.serviceRepository.delete(id);
      if (!result) {
        return { errors: ['Serviço não encontrado'] };
      }
      return {};
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}