import { UserService } from "../../application/user.service.js";

class UserController {
  constructor(){
    this.userService = new UserService();
  }

  async currentUser(req, res) {
    const result = await this.userService.getCurrentUser(req);
    if (result.status != 200) {
      return res.status(result.status).json({ error: result.error });
    }
    const user = result.data;
    res.json({ id: user.id, email: user.email, name: user.name, status: user.status });
  }

  async updateUser(req, res) {
    const result = await this.userService.updateUser(req);
    if (result.status != 200) {
      return res.status(result.status).json({ error: result.error });
    }
    const user = result.data;

    res.json({ id: user.id, email: user.email, name: user.name });
  }

  async deactivateUser(req, res) {
    const result = await this.userService.deactivateUser(req);
    if (result.status != 200) {
      return res.status(result.status).json({ error: result.error });
    }
    res.status(204).send();
  }
}

export default UserController;