import authService from "../../../application/auth.service.js";

class AuthController {
  async login(req, res) {
    const { email, password } = req.body || {};

    const result = await authService.authenticateUser(email, password);

    if (result.status != 201) {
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
    const result = await authService.registerUser(req.body);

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
    const { refresh_token } = req.body || {};

    const result = await authService.refreshToken(refresh_token);
    if (result.status != 201) {
      return res.status(result.status).json({ error: result.error });
    }

    res.json(
      { 
        access_token: result.data.token,
        refresh_token: result.data.refreshToken
      }
    );
  }

  async currentUser(req, res) {
    const result = await authService.getCurrentUser(req.user.id);
    if (result.status != 200) {
      return res.status(result.status).json({ error: result.error });
    }
    const user = result.data;

    res.json({ id: user.id, email: user.email, name: user.name });
  }
}

export default AuthController;