import { ServiceValidator } from '../validators/service.validator.js';
import { ServiceRepository } from '../../infra/prisma/service.repository.js';
import { ResourceRepository } from '../../../../../contexts/inventory/resources/infra/prisma/resource.repository.js';

const serviceRepository = new ServiceRepository();
const resourceRepository = new ResourceRepository();

export class ServicesService {
  static async create(data) {
    const validator = new ServiceValidator(data, serviceRepository, resourceRepository);
    const errors = await validator.validateCreate();

    if (errors.length > 0) {
      return { errors };
    }

    const service = await serviceRepository.create(data);
    return { service };
  }

  static async get(id) {
    const service = await serviceRepository.findById(id);
    if (!service) {
      return { errors: ['Serviço não encontrado'] };
    }
    return { service };
  }

  static async list() {
    const services = await serviceRepository.findAll();
    return { services };
  }

  static async update(id, data) {
    const validator = new ServiceValidator(data, serviceRepository, resourceRepository);
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const service = await serviceRepository.update(id, data);
    return { service };
  }

  static async restore(id) {
    const validator = new ServiceValidator({}, serviceRepository, resourceRepository);
    const errors = await validator.validateRestore(id);

    if (errors.length > 0) {
      return { errors };
    }

    const service = await serviceRepository.restore(id);
    if (!service) {
      return { errors: ['Serviço não encontrado'] };
    }
    return { service };
  }

  static async delete(id) {
    const validator = new ServiceValidator({}, serviceRepository, resourceRepository);
    const errors = await validator.validateDelete(id);

    if (errors.length > 0) {
      return { errors };
    }
    
    const result = await serviceRepository.delete(id);
    if (!result) {
      return { errors: ['Serviço não encontrado'] };
    }
    return {};
  }
}