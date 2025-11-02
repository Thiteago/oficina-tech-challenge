import { UserValidator } from "./validators/user.validator.js";

export class UserService {
  constructor(userRepository){
    this.userRepository = userRepository;
    this.errors = [];
  }

  async getCurrentUser(request){
    try {
      const result = await this.getUserFromToken(request);
      if (result.status != 200){
        this.errors.push({ status: result.status, error: result.error });
        return this.errors;
      }

      const user = result.data;
      return { status: 200, data: user };
    } catch (error) {
      console.error(error)
      this.errors.push({ status: 500, error: "Internal server error" })
      return this.errors;
    }
  }

  async getUserById(request){
    const validator = new UserValidator(this.userRepository, { id: request.params.id });
    try{
      const errors = await validator.validateGet();
      if (errors.length > 0) {
        this.errors.push({ status: 400, error: errors });
        return this.errors;
      }

      const { id } = request.params;
      const user = await this.userRepository.findById(id);
      if (!user) {
        this.errors.push({ status: 404, error: "User not found" });
        return this.errors;
      }
      
      return { status: 200, data: user };
    }catch (error) {
      console.error(error)
      this.errors.push({ status: 500, error: "Internal server error" })
      return this.errors;
    }
  }

  async updateUser(dataForm, userId){
    const userValidator = new UserValidator(this.userRepository, dataForm);
    try{
      const errors = await userValidator.validateUpdate(userId);
      if (errors.length > 0) {
        this.errors.push({ status: 400, error: errors });
        return this.errors;
      }

      const updatedUser = await this.userRepository.update(userId, dataForm);
      return { status: 200, data: updatedUser };
    }catch (error) {
      console.error(error)
      this.errors.push({ status: 500, error: "Internal server error" });
      return this.errors;
    }
  }

  async deactivateUser(userId){
    const userValidator = new UserValidator(this.userRepository, { id: userId });
    try{
      const errors = await userValidator.validateGet();
      if (errors.length > 0) {
        this.errors.push({ status: 400, error: errors });
        return this.errors;
      }

      await this.userRepository.update(userId, { status: "INACTIVE" });
      return { status: 204 };
    }catch (error) {
      console.error(error)
      this.errors.push({ status: 500, error: "Internal server error" });
      return this.errors;
    }
  }

  async getUserFromToken(request) {
    try {
      const token = request.headers.authorization.split(" ")[1];
      const user = await this.userRepository.findByToken(token);
      if (!user) return { status: 404, error: "User not found" };

      return { status: 200, data: user };
    } catch (error) {
      console.error(error)
      return { status: 500, error: "Internal server error" };
    }
  }

  async listUsers(){
    try{
      const users = await this.userRepository.findAll()
      return { users };
    } catch(error) {
      console.error(error);
      return { errors: [{ error: "Internal server error "}]}
    }
  }
}