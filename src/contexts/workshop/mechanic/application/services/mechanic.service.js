import { MechanicValidator } from '../validators/mechanic.validator.js';

export class MechanicService {
  constructor(mechanicRepository, userRepository) {
    this.mechanicRepository = mechanicRepository;
    this.userRepository = userRepository;
  }

  async create(data) {
    try {
      const mechanicValidator = new MechanicValidator(data, this.mechanicRepository,this.userRepository);
      const errors = await mechanicValidator.validateCreate();

      if (errors.length > 0) {
        return { errors };
      }

      const newMechanic = await this.mechanicRepository.create(data);
      return { mechanic: newMechanic };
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
      const validator = new MechanicValidator(data, this.mechanicRepository, this.userRepository);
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
      const validator = new MechanicValidator({}, this.mechanicRepository, this.userRepository);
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
      const validator = new MechanicValidator({}, this.mechanicRepository, this.userRepository);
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