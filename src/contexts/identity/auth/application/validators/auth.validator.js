import bcrypt from "bcryptjs";

export class AuthValidator {
  constructor(repository, data){
    this.repository = repository;
    this.data = data || {};
    this.errors = [];
  }

  async validate() {
    const { email, password } = this.data || {};

    if (!email) this.errors.push("E-mail é obrigatório");
    if (!password) this.errors.push("Senha é obrigatório");

    if (email){
      const userExists = await this.repository.findByEmail(email);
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

  async validateRefreshToken() {
    const { refresh_token } = this.data || {};
    if (!refresh_token) this.errors.push("Refresh token é obrigatório");

    if(refresh_token){
      const storedToken = await this.repository.findByToken(refresh_token);
      if (!storedToken || new Date() > storedToken.expiresAt) {
        this.errors.push("Refresh token inválido ou expirado");
      }
    }

    return this.errors;
  }
}
