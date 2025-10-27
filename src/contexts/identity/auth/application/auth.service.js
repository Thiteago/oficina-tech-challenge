import { UserValidator } from "./validators/user.validator.js";
import { AuthValidator } from "./validators/auth.validator.js";
import { UserRepository } from "../infra/prisma/user.repository.js";
import { RefreshTokenRepository } from "../infra/prisma/refresh-token.repository.js";

const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();

class AuthService {
  async authenticateUser(dataForm) {
    const authValidator = new AuthValidator(userRepository, dataForm);
    try {
      const errors = await authValidator.validate();
      if (errors.length > 0) {
        return { status: 400, error: errors };
      }

      const user = await userRepository.findByEmailAndPassword(dataForm.email, dataForm.password);
      if (!user) {
        return { status: 401, error: "Invalid email or password" };
      }
      
      const tokenData = await refreshTokenRepository.getLastRefreshTokenByUserId(user.id);
      const { token, refreshToken } = await refreshTokenRepository.regenerateRefreshToken(tokenData || { user });
      
      return { status: 200, data: { token, refreshToken, user } };
    } catch (error) {
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }

  async registerUser(dataForm) {
    const userValidator = new UserValidator(userRepository, dataForm);
    try{
      const errors = await userValidator.validateCreate();
      if (errors.length > 0) {
        return { status: 400, error: errors };
      }

      const user = await userRepository.create(dataForm);
      const { token, refreshToken } = await refreshTokenRepository.regenerateRefreshToken({ user });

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
    const authValidator = new AuthValidator(refreshTokenRepository, dataForm);
    try{
      const errors = await authValidator.validateRefreshToken();
      if (errors.length > 0) {
        return { status: 400, error: errors };
      }

      const { refresh_token } = dataForm;
      const storedToken = await refreshTokenRepository.findByToken(refresh_token);
      
      const { token, refreshToken } = await refreshTokenRepository.regenerateRefreshToken(storedToken);
      
      return { status: 201, data: { token, refreshToken } };
    } catch (error) {
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }
}

export default new AuthService();
