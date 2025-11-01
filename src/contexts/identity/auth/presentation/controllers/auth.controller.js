import { AuthService } from "../../application/auth.service.js";
import { UserRepository } from "../../infra/prisma/user.repository.js";
import { RefreshTokenRepository } from "../../infra/prisma/refresh-token.repository.js";

const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();
const authServiceInstance = new AuthService(userRepository, refreshTokenRepository);

class AuthController {
  async login(req, res) {
    const result = await authServiceInstance.authenticateUser(req.body);

    if (result.status != 200) {
      return res.status(result.status).json({ error: result.error });
    }

    res.json(
      {
        access_token: result.data.token,
        refresh_token: result.data.refreshToken,
        user: {
          id: result.data.user.id,
          email: result.data.user.email,
          name: result.data.user.name,
          role: result.data.user.role
        }
      });
  }

  async register(req, res) {
    const result = await authServiceInstance.registerUser(req.body);

    if (result.status != 201) {
      return res.status(result.status).json({ error: result.error });
    }

    res.status(201).json(
      { 
        access_token: result.data.token,
        refresh_token: result.data.refreshToken,
        user: {
          id: result.data.user.id,
          email: result.data.user.email,
          name: result.data.user.name,
          role: result.data.user.role
        }
      }
    );
  }

  async refresh(req, res) {
    const result = await authServiceInstance.refreshToken(req.body);
    if (result.status != 201) {
      return res.status(result.status).json({ error: result.error });
    }

    res.status(201).json(
      { 
        access_token: result.data.token,
        refresh_token: result.data.refreshToken
      }
    );
  }
}

export default AuthController;