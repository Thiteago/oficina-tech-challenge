import { UserValidator } from "./validators/user.validator.js";
import { AuthValidator } from "./validators/auth.validator.js";

export class AuthService {
  constructor(userRepository, refreshTokenRepository, clientRepository) {
    this.userRepository = userRepository;
    this.refreshTokenRepository = refreshTokenRepository;
    this.clientRepository = clientRepository
  }

  async authenticateUser(dataForm) {
    try {
      const authValidator = new AuthValidator(this.userRepository, dataForm);
      const errors = await authValidator.validate();
      if (errors?.length > 0) {
        return { status: 400, error: errors };
      }

      const user = await this.userRepository.findByEmailAndPassword(dataForm.email, dataForm.password);
      if (!user) {
        return { status: 401, error: "Invalid email or password" };
      }
      
      const tokenData = await this.refreshTokenRepository.getLastRefreshTokenByUserId(user.id);
      const { token, refreshToken } = await this.refreshTokenRepository.regenerateRefreshToken(tokenData || { user });
      
      return { status: 200, data: { token, refreshToken, user } };
    } catch (error) {
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }

  async registerUser(dataForm) {
    try{
      const userValidator = new UserValidator(this.userRepository, dataForm);
      const errors = await userValidator.validateCreate();
      if (errors?.length > 0) {
        return { status: 400, error: errors };
      }

      const user = await this.userRepository.create(dataForm);
      const { token, refreshToken } = await this.refreshTokenRepository.regenerateRefreshToken({ user });

      return { status: 201, data: { token, refreshToken, user } };
    } catch (error) {
      if (error?.message){
        return { status: error.message.status, error: error.message.error };
      } 
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }

  async refreshToken(dataForm) {
    try{
      const authValidator = new AuthValidator(this.refreshTokenRepository, dataForm);
      const errors = await authValidator.validateRefreshToken();
      if (errors?.length > 0) {
        return { status: 400, error: errors };
      }

      const { refresh_token } = dataForm;
      const storedToken = await this.refreshTokenRepository.findByToken(refresh_token);
      
      const { token, refreshToken } = await this.refreshTokenRepository.regenerateRefreshToken(storedToken);
      
      return { status: 201, data: { token, refreshToken } };
    } catch (error) {
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }

  async findClientByCPF(dataForm){
    try{
      const authValidator = new AuthValidator(this.clientRepository, dataForm);
      const errors = await authValidator.validateCpf();
      
      if (errors?.length > 0) {
        return { status: 400, error: errors };
      }

      const { cpf } = dataForm;
      const client = await this.clientRepository.findByDocument(cpf);
      
      return { status: 201, data: { client } };
    } catch (error) {
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }
}