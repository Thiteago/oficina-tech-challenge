import { generateToken } from "../../../shared/auth/jwt.service.js";
import { UserValidator } from "./validators/register-user.validator.js";
import { AuthValidator } from "./validators/auth.validator.js";
import { UserRepository } from "../infra/prisma/user.repository.js";
import { RefreshTokenRepository } from "../infra/prisma/refresh-token.repository.js";

const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();

class AuthService {
  async authenticateUser(email, password) {
    const authValidator = new AuthValidator(userRepository, { email, password });
    try {
      const errors = await authValidator.validate();
      if (errors.length > 0) {
        return { status: 400, error: errors };
      }

      const { token, refreshToken } = await this.generateTokens(user);
      return { status: 201, data: { token, refreshToken, user } };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async registerUser(dataForm) {
    console.log(dataForm)
    const userValidator = new UserValidator(userRepository, dataForm);
    try{
      const errors = await userValidator.validateCreate();
      console.log(errors)
      if (errors.length > 0) {
        return { status: 400, error: errors };
      }

      const user = await userRepository.create(dataForm);
      const { token, refreshToken } = await this.generateTokens(user);

      return { status: 201, data: { token, refreshToken, user } };
    } catch (error) {
      if (error.message && error.message.status){
        return { status: error.message.status, error: error.message.error };
      } 
      return { status: 500, error: "Internal server error" };
    }
  }

  async refreshToken(oldRefreshToken) {
    try{
      if (!oldRefreshToken) {
        return { status: 400, error: "Refresh token é obrigatório" };
      }

      const storedToken = await refreshTokenRepository.findByToken(oldRefreshToken);
      if (!storedToken || new Date() > storedToken.expiresAt) {
        return { status: 401, error: "Refresh token inválido ou expirado" };
      }

      const { token, refreshToken } = await this.generateTokens(storedToken.user);
      await prisma.refreshToken.delete({ where: { id: storedToken.id } });

      return { status: 201, data: { token, refreshToken } };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async getCurrentUser(userId){
    try{
      const user = await userRepository.findById(userId);
      if (!user) return { status: 404, error: "User not found" };
      return { status: 200, data: user };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async generateTokens(user) {
    const token = generateToken({ id: user.id, email: user.email, name: user.name, type: "access" });
    const refreshToken = generateToken({ id: user.id, email: user.email, name: user.name, type: "refresh" }, "15d");

    await refreshTokenRepository.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
    });

    return { token, refreshToken };
  }
}

export default new AuthService();
