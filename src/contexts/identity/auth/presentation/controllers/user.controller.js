import { UserService } from "../../application/user.service.js";
import { UserRepository } from "../../infra/prisma/user.repository.js";

const userRepository = new UserRepository()
const userService = new UserService(userRepository)
export class UserController {
  static async currentUser(req, res) {
    try {
      const result = await userService.getCurrentUser(req);
      
      if (this.handleServiceErrors(result, res)) return;
  
      const user = result.data;
      res.json({ id: user.id, email: user.email, name: user.name, status: user.status });
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getUser(req, res) {
    try {
      const result = await userService.getUserById(req);
      
      if (this.handleServiceErrors(result, res)) return;
  
      const user = result.data;
      res.json({ id: user.id, email: user.email, name: user.name, status: user.status, role: user.role });
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  } 

  static async updateUser(req, res) {
    try {
      const result = await userService.updateUser(req.body, req.params.id);
      
      if (this.handleServiceErrors(result, res)) return;
  
      const user = result.data;
      res.json( { id: user.id, email: user.email, name: user.name, status: user.status, role: user.role } );
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async deactivateUser(req, res) {
    try {
      const result = await userService.deactivateUser(req.params.id);
      
      if (this.handleServiceErrors(result, res)) return;
      
      res.status(204).send();
    } catch (error) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static async listUsers(req, res) {
    try{
      const users = await userService.listUsers();
      return res.status(200).json(users)
    } catch( error ) {
      console.error(error)
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  static handleServiceErrors(result, res) {
    if (Array.isArray(result) && result?.length > 0) {
      const { status, error } = result[0]; 
      
      const responseBody = result.length > 1 || Array.isArray(error)
        ? { errors: result }
        : { error: error };

      res.status(status).json(responseBody);
      return true; 
    }
    return false;
  }
}