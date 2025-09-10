import prisma from "../../../shared/infra/database/prisma.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../../../shared/auth/jwt.service.js";

class AuthController {
  async login(req, res) {
    const { email, password } = req.body || {};

    if(!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if(!user){ return res.status(401).json({ error: "Invalid credentials" }); }

    const isValid = await bcrypt.compare(password, user.password);
    if(!isValid){ return res.status(401).json({ error: "Invalid credentials" }); }

    const { token, refreshToken } = await this.#generateTokens(user);
    res.json({ access_token: token, refresh_token: refreshToken, user: { id: user.id, email: user.email, name: user.name } });
  }

  async register(req, res) {
    const { email, password, name } = req.body || {};

    console.log(req.body);
  
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { email, password: passwordHash, name },
    });

    console.log(newUser);

    const { token, refreshToken } = await this.#generateTokens(newUser);

    res.status(201).json({ access_token: token, refresh_token: refreshToken, user: { id: newUser.id, email: newUser.email, name: newUser.name } });
  }

  async refresh(req, res) {
    const { refresh_token } = req.body || {};

    if (!refresh_token) {
      return res.status(400).json({ error: "Refresh token is required" });
    }

    const storedToken = await prisma.refreshToken.findUnique({ where: { token: refresh_token }, include: { user: true } });
    if (!storedToken || new Date() > storedToken.expiresAt) {
      return res.status(401).json({ error: "Invalid or expired refresh token" });
    }

    const { token, refreshToken } = await this.#generateTokens(storedToken.user);
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });

    res.json({ access_token: token, refresh_token: refreshToken });
  }

  async getCurrentUser(req, res) {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ id: user.id, email: user.email, name: user.name });
  }

  async #generateTokens(user) {
    const token = generateToken({ id: user.id, email: user.email, name: user.name, type: 'access' });
    const refreshToken = generateToken({ id: user.id, email: user.email, name: user.name, type: 'refresh' }, '15d');

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) // 15 days
      }
    });
    return { token, refreshToken };
  }
}

export default AuthController;