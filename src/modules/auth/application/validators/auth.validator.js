import bcrypt from "bcryptjs";

export class AuthValidator {
  constructor(userRepository, data){
    this.userRepository = userRepository;
    this.data = data;
    this.errors = [];
  }

  async validate() {
    const { email, password } = this.data || {};

    if (!email) this.errors.push("E-mail é obrigatório");
    if (!password) this.errors.push("Senha é obrigatório");

    if (email){
      const userExists = await this.userRepository.findByEmail(email);
      if (!userExists) this.errors.push("Usuário não existente");

      if(userExists && userExists.status === "INACTIVE"){
        this.errors.push("Usuário inativo");
      }

      if(password && userExists){
        const validPassword =  await bcrypt.compare(password, userExists.password);
        if (!validPassword) this.errors.push("Senha inválida");
      }
    }

    return this.errors;
  }
}
