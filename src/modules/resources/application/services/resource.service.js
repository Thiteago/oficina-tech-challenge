import { ResourceValidator } from '../validators/resource.validator.js';
import { ResourceRepository } from '../../infra/prisma/resource.repository.js';

const resourceRepository = new ResourceRepository();

export class ResourceService {
  static async create(data){
    const validator = new ResourceValidator(data, resourceRepository);
    const errors = await validator.validateCreate(data);

    if (errors.length > 0) {
      return { errors };
    }

    const resource = await resourceRepository.create(data);
    return { resource };
  }

  static async list(){
    const resources = await resourceRepository.findAll();
    return { resources };
  }

  static async get(id){
    const validator = new ResourceValidator({}, resourceRepository);
    const errors = await validator.validateGet(id);

    if (errors.length > 0) {
      return { errors };
    }

    const resource = await resourceRepository.findById(id);
    if (!resource) {
      return { errors: ["Recurso não encontrado"] };
    }
    return { resource };
  }

  static async update(id, data){
    const validator = new ResourceValidator(data, resourceRepository);
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const resource = await resourceRepository.update(id, data);
    return { resource };
  }

  static async delete(id){
    const validator = new ResourceValidator({}, resourceRepository);
    const errors = await validator.validateDelete(id);
    if (errors.length > 0) {
      return { errors };
    }

    await resourceRepository.softDelete(id);
    return { success: true };
  }

  static async restore(id){
    const validator = new ResourceValidator({}, resourceRepository);
    const errors = await validator.validateRestore(id);

    if (errors.length > 0) return { errors };

    const resource = await resourceRepository.update(id, { deletedAt: null });
    return { resource };
  }
}