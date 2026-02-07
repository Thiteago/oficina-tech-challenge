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

  async validateCpf(){
    const { cpf } = this.data || {};

    if (!cpf) this.errors.push("CPF é obrigatório");

    if (cpf){
      const isCpfValid = this.isValidCPF(cpf)
      if(isCpfValid) {
        const userExists = await this.repository.findByDocument(cpf);
        if (!userExists) this.errors.push("Não existe um cliente com o documento informado");
      }else{
        this.errors.push("O documento informado não é um CPF válido.")
      }
    }

    return this.errors;
  }

  isValidCPF(cpf) {
    cpf = cpf.replaceAll(/\D/g, '')
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false

    let sum = 0
    for (let i = 0; i < 9; i++) sum += cpf[i] * (10 - i)
    let check1 = (sum * 10) % 11
    if (check1 === 10) check1 = 0
    if (check1 != cpf[9]) return false

    sum = 0
    for (let i = 0; i < 10; i++) sum += cpf[i] * (11 - i)
    let check2 = (sum * 10) % 11
    if (check2 === 10) check2 = 0

    return check2 == cpf[10]
  }
}
