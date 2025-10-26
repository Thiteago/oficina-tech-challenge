import { MechanicValidator } from '../validators/mechanic.validator.js';
import { UserValidator } from '../../../../identity/auth/application/validators/user.validator.js';
import { MechanicRepository } from '../../infra/prisma/mechanic.repository.js';
import { UserRepository } from '../../../../identity/auth/infra/prisma/user.repository.js';

const mechanicRepository = new MechanicRepository();
const userRepository = new UserRepository();

export class MechanicService {
  static async create(data) {
    const userValidator = new UserValidator(userRepository, data);
    const errors = await userValidator.validateCreate(["role"]);

    if (errors.length > 0) {
      return { errors };
    }

    const { email, name, password, ...mechanicData } = data;
    const role = 'MECHANIC';
    const user = await userRepository.create({ email, name, password, role });
    const mechanic = await mechanicRepository.create({ ...mechanicData, userId: user.id });
    return { mechanic };
  }

  static async get(id) {
    const mechanic = await mechanicRepository.findById(id);
    if (!mechanic) {
      return { errors: ['Mecânico não encontrado'] };
    }
    return { mechanic };
  }

  static async list() {
    const mechanics = await mechanicRepository.findAll();
    return { mechanics };
  }

  static async update(id, data) {
    const validator = new MechanicValidator(data, mechanicRepository);
    const errors = await validator.validateUpdate(id);

    if (errors.length > 0) {
      return { errors };
    }

    const mechanic = await mechanicRepository.update(id, data);
    return { mechanic };
  }

  static async restore(id) {
    const validator = new MechanicValidator({}, mechanicRepository);
    const errors = await validator.validateRestore(id);

    if (errors.length > 0) return { errors };

    const mechanic = await mechanicRepository.restore(id);
    const user = await userRepository.update(mechanic.userId, { status: 'ACTIVE' });
    return { mechanic };
  }

  static async delete(id) {
    const validator = new MechanicValidator({}, mechanicRepository);
    const errors = await validator.validateDelete(id);
    if (errors.length > 0) {
      return { errors };
    }

    const mechanic = await mechanicRepository.findById(id);
    await mechanicRepository.softDelete(id);
    await userRepository.softDelete(mechanic.userId);
    return {};
  }
}