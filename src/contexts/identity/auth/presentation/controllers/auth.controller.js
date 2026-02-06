import { AuthService } from "../../application/auth.service.js";
import { UserRepository } from "../../infra/prisma/user.repository.js";
import { RefreshTokenRepository } from "../../infra/prisma/refresh-token.repository.js";
import { ClientRepository } from "../../../../workshop/client/infra/prisma/client.repository.js";

const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();
const clientRepository = new ClientRepository();
const authServiceInstance = new AuthService(userRepository, refreshTokenRepository, clientRepository);

export class AuthController {
  static async login(req, res) {
    try {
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
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async register(req, res) {
    try {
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
      )
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async refresh(req, res) {
    try {
      const result = await authServiceInstance.refreshToken(req.body);
      if (result.status != 201) {
        return res.status(result.status).json({ error: result.error });
      }
  
      res.status(201).json(
        { 
          access_token: result.data.token,
          refresh_token: result.data.refreshToken
        }
      )
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async validateUser(req, res){
    try{
      const result = await authServiceInstance.findClientByCPF(req.body)

      if (result.status != 201) {
        return res.status(result.status).json({ error: result.error });
      }

      return res.status(201).json({ 
        exists: true,
        status: result.data.client.user.status,
        client_id: result.data.client.id,
        id: result.data.client.user.id
      })
    }catch (error){
      console.error(error)
      return res.status(500).json({ error: "Internal server error" })
    }
  }
}