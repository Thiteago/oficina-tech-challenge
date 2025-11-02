import { UserValidator } from '../../../../identity/auth/application/validators/user.validator.js';

export class MechanicValidator {
  constructor(data, mechanicRepository, userRepository) {
    this.data = data || {};
    this.mechanicRepository = mechanicRepository;
    this.userRepository = userRepository;
    this.errors = [];
  }
  
  async validateCreate() {
    const { user } = this.data;

    if (!user) {
      this.errors.push("Dados do usuário são obrigatórios");
      return this.errors;
    }

    const userData = { ...user, role: 'MECHANIC' };
    const userValidator = new UserValidator(this.userRepository, userData);
    const userErrors = await userValidator.validateCreate();
    
    if (userErrors.length > 0) {
      this.errors.push(...userErrors);
    }
    return this.errors;
  }

  async validateUpdate(id) {
    await this.validateUserFields();
    const { userId, createdAt, updatedAt, deletedAt } = this.data;

    if (userId || createdAt || updatedAt || deletedAt) {
      let fieldName = null;

      if (userId) fieldName = 'userId';
      else if (createdAt) fieldName = 'createdAt';
      else if (updatedAt) fieldName = 'updatedAt';
      else fieldName = 'deletedAt';

      this.errors.push(`Não é possível alterar o ${fieldName} do mecânico`);
    }

    const mechanic = await this.mechanicRepository.findById(id);
    if (!mechanic) {
      this.errors.push('Mecânico não encontrado');
    }

    return this.errors;
  }

  async validateUserFields(){
    const { name, email, password} = this.data
    if(name || email || password) this.errors.push("Dados de usuário informados, por favor, utilize a rota adequada.")
  }

  async validateRestore(id) {
    const mechanic = await this.mechanicRepository.findById(id, true);
    if (!mechanic) {
      this.errors.push('Mecânico não encontrado');
    } else if (!mechanic.deletedAt) {
      this.errors.push('Mecânico não está deletado');
    }
    return this.errors;
  }

  async validateDelete(id) {
    const mechanic = await this.mechanicRepository.findById(id);
    if (!mechanic) {
      this.errors.push('Mecânico não encontrado');
    }

    if(mechanic){
      if(mechanic.deletedAt || mechanic.user.status === 'INACTIVE'){
        this.errors.push('Mecânico já está inativo');
      }
    }

    return this.errors;
  }
}