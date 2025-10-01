import { UserRepository } from "../infra/prisma/user.repository.js";
import { UserValidator } from "./validators/user.validator.js";

export class UserService {
  constructor(){
    this.userRepository = new UserRepository();
  }

  async getCurrentUser(request){
    try {
      const result = await this.getUserFromToken(request);
      if (result.status != 200) return { status: result.status, error: result.error };

      const user = result.data;
      return { status: 200, data: user };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async updateUser(request){
    const dataForm = request.body;
    const userValidator = new UserValidator(this.userRepository, dataForm);
    try{
      const result = await this.getUserFromToken(request);
      if (result.status != 200) return { status: result.status, error: result.error };

      const user = result.data;
      const errors = await userValidator.validateUpdate(user);

      if (errors.length > 0) {
        return { status: 400, error: errors };
      }

      const updatedUser = await this.userRepository.update(user, dataForm);
      return { status: 200, data: updatedUser };
    }catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async deactivateUser(request){
    try{
      const result = await this.getUserFromToken(request);
      if (result.status != 200) return { status: result.status, error: result.error };

      const user = result.data;
      await this.userRepository.update(user, { status: "INACTIVE" });
      return { status: 204 };
    }catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async getUserFromToken(request) {
    try {
      const token = request.headers.authorization.split(" ")[1];
      if (!token) return { status: 400, error: "Token is required" };

      const user = await this.userRepository.findByToken(token);
      if (!user) return { status: 404, error: "User not found" };

      return { status: 200, data: user };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }
}