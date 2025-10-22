import { UserService } from "../../application/user.service.js";

class UserController {
  constructor(){
    this.userService = new UserService();
  }

  async currentUser(req, res) {
    const result = await this.userService.getCurrentUser(req);
    
    if (this._handleServiceErrors(result, res)) return;

    const user = result.data;
    res.json({ id: user.id, email: user.email, name: user.name, status: user.status });
  }

  async getUser(req, res) {
    const result = await this.userService.getUserById(req);
    
    if (this._handleServiceErrors(result, res)) return;

    const user = result.data;
    res.json({ id: user.id, email: user.email, name: user.name, status: user.status, role: user.role });
  } 

  async updateUser(req, res) {
    const result = await this.userService.updateUser(req.body, req.params.id);
    
    if (this._handleServiceErrors(result, res)) return;

    const user = result.data;
    res.json( { id: user.id, email: user.email, name: user.name, status: user.status, role: user.role } );
  }

  async deactivateUser(req, res) {
    const result = await this.userService.deactivateUser(req.params.id);
    
    if (this._handleServiceErrors(result, res)) return;
    
    res.status(204).send();
  }

  _handleServiceErrors(result, res) {
    if (Array.isArray(result) && result.length > 0) {
      const { status, error } = result[0]; 
      
      const responseBody = result.length > 1 || Array.isArray(error)
        ? { errors: result }
        : { error: error };

      return res.status(status).json(responseBody);
    }
    return false;
  }
}

export default UserController;