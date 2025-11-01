import { MechanicValidator } from '../validators/mechanic.validator.js';
import { UserValidator } from '../../../../identity/auth/application/validators/user.validator.js';

export class MechanicService {
  constructor(mechanicRepository, userRepository) {
    this.mechanicRepository = mechanicRepository;
    this.userRepository = userRepository;
  }

  async create(data) {
    try {
      const userValidator = new UserValidator(this.userRepository, data);
      const errors = await userValidator.validateCreate(["role"]);

      if (errors.length > 0) {
        return { errors };
      }

      const { email, name, password, ...mechanicData } = data;
      const role = 'MECHANIC';
      const user = await this.userRepository.create({ email, name, password, role });
      const mechanic = await this.mechanicRepository.create({ ...mechanicData, userId: user.id });
      return { mechanic };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async get(id) {
    try {
      const mechanic = await this.mechanicRepository.findById(id);
      if (!mechanic) {
        return { errors: ['Mecânico não encontrado'] };
      }
      return { mechanic };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async list() {
    try {
      const mechanics = await this.mechanicRepository.findAll();
      return { mechanics };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async update(id, data) {
    try{
      const validator = new MechanicValidator(data, this.mechanicRepository);
      const errors = await validator.validateUpdate(id);

      if (errors.length > 0) {
        return { errors };
      }

      const mechanic = await this.mechanicRepository.update(id, data);
      return { mechanic };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async restore(id) {
    try {
      const validator = new MechanicValidator({}, this.mechanicRepository);
      const errors = await validator.validateRestore(id);

      if (errors.length > 0) return { errors };

      const mechanic = await this.mechanicRepository.restore(id);
      await this.userRepository.update(mechanic.userId, { status: 'ACTIVE' });
      return { mechanic };
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }

  async delete(id) {
    try {
      const validator = new MechanicValidator({}, this.mechanicRepository);
      const errors = await validator.validateDelete(id);
      if (errors.length > 0) {
        return { errors };
      }

      const mechanic = await this.mechanicRepository.findById(id);
      await this.mechanicRepository.softDelete(id);
      await this.userRepository.softDelete(mechanic.userId);
      return {};
    } catch (error) {
      console.error(error)
      return { errors: [{ error: "Internal server error" }] };
    }
  }
}