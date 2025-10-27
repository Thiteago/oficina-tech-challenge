export class MechanicValidator {
  constructor(data, mechanicRepository) {
    this.data = data;
    this.mechanicRepository = mechanicRepository;
    this.errors = [];
  }

  async validateUpdate(id) {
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