export class MechanicValidator {
  constructor(data, mechanicRepository) {
    this.data = data;
    this.mechanicRepository = mechanicRepository;
    this.errors = [];
  }

  async validateUpdate(id) {
    const { userId, createdAt, updatedAt, deletedAt } = this.data;
    if (userId || createdAt || updatedAt || deletedAt) {
      this.errors.push(`Não é possível alterar o ${userId ? 'userId' : createdAt ? 'createdAt' : updatedAt ? 'updatedAt' : 'deletedAt'} do mecânico`);
    }

    const mechanic = await this.mechanicRepository.findById(id);
    if (!mechanic) {
      this.errors.push('Mecânico não encontrado');
      return this.errors;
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