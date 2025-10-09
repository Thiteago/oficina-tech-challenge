import { Email } from "../../domain/value-objects/email.vo.js";
import { Role } from "../../domain/value-objects/role.vo.js";
import { Name } from "../../domain/value-objects/name.vo.js";

export class UserValidator {
  constructor(userRepository, data){
    this.userRepository = userRepository;
    this.data = data || {};
    this.errors = [];
  }

  async validateBase(ignoreFields = []) {
    const { email, name, password, role } = this.data;

    if (!email && !ignoreFields.includes("email")) this.errors.push("E-mail é obrigatório");
    if (!name && !ignoreFields.includes("name")) this.errors.push("Nome é obrigatório");
    if (!password) this.errors.push("Senha é obrigatório");
    if (!role && !ignoreFields.includes("role")) this.errors.push("Role é obrigatório");

    return this.errors;
  }

  async validateGet(){
    const { id } = this.data;
    if (!id) {
      this.errors.push("ID é obrigatório");
      return this.errors;
    }

    const user = await this.userRepository.findById(id);
    if (!user) {
      this.errors.push("Usuário não encontrado");
      return this.errors;
    }

    return this.errors;
  }

  async validateCreate(ignoreFields = []) {
    await this.validateBase(ignoreFields);

    const { email, role, name, password } = this.data;

    if (email && !ignoreFields.includes("email")) {
      try {
        const emailInstance = new Email(email);
        const existingUser = await this.userRepository.findByEmail(emailInstance.value);
        if (existingUser) this.errors.push("E-mail já está em uso");
      } catch (err) {
        this.errors.push(err.message);
      }
    }

    if (role && !ignoreFields.includes("role")) {
      try {
        new Role(role);
      } catch (err) {
        this.errors.push(err.message);
      }
    }

    if (name && !ignoreFields.includes("name")) {
      try {
        new Name(name);
      } catch (err) {
        this.errors.push(err.message);
      }
    }

    if (password && (password.length < 6 || password.length > 50)) {
      this.errors.push("Senha deve ter entre 6 e 50 caracteres");
    }

    return this.errors;
  }

  async validateUpdate(userId) {
    try {
      const { email, name, password, role } = this.data;
      
      const user = await this.userRepository.findById(userId);
      if (!user) {
        this.errors.push("Usuário não encontrado");
        return this.errors;
      }

      if (email) {
        try {
          const emailVO = new Email(email);
          if (emailVO.value !== user.email) {
            const existingUser = await this.userRepository.findByEmail(emailVO.value);
            if (existingUser) this.errors.push("E-mail já está em uso");
          }
        } catch (err) {
          this.errors.push(err.message);
        }
      }

      if (role) {
        try {
          new Role(role);
        } catch (err) {
          this.errors.push(err.message);
        }
      }

      if (name) {
        try {
          new Name(name);
        } catch (err) {
          this.errors.push(err.message);
        }
      }

      if (password && (password.length < 6 || password.length > 50)) {
        this.errors.push("Senha deve ter entre 6 e 50 caracteres");
      }
    } catch (error) {
      this.errors.push("Erro ao validar dados do usuário");
    }
    return this.errors;
  }
}
