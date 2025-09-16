import prisma from "../../../shared/infra/database/prisma.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../../../shared/auth/jwt.service.js";

class AuthService {
  async authenticateUser(email, password) {
    try{
      if (!email || !password) {
        return { status: 400, error: "Email and password are required" };
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return { status: 401, error: "Invalid credentials" };
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return { status: 401, error: "Invalid credentials" };
      }

      const { token, refreshToken } = await this.generateTokens(user);
      return { status: 201, data: { token, refreshToken, user } };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async registerUser(dataForm) {
    try{
      const { email, name, password, role, phone, document, address} = dataForm || {};
      if (!email || !password || !name || !role) {
        throw new Error({ status: 400, error: "Email, password, name and role are required" });
      }
      
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) return { status: 409, error: "Email already in use" };
      
      const passwordHash = await bcrypt.hash(password, 10);

      const result = await prisma.$transaction(async (prisma) => {
        const user = await prisma.user.create({
          data: {email, name, password: passwordHash, role},
        });
        if (role === 'CLIENT') {
          if (!phone || !document || !address) {
            throw new Error({ status: 400, error: "Phone, document and address are required" });
          }

          const addressRecord = await prisma.address.create({
            data: {
              street: address.street,
              city: address.city,
              state: address.state,
              zipCode: address.zipCode,
              country: address.country || 'Brasil',
            },
          });
          await prisma.client.create({
            data: {
              phone,
              document,
              documentType: 'CPF',
              addressId: addressRecord.id,
              userId: user.id,
            },
          });
        } else if (role === 'MECHANIC') {
          await prisma.mechanic.create({
            data: {userId: user.id},
          });
        }
        return user;
      });
      
      const { token, refreshToken } = await this.generateTokens(result);
      return { status: 201, data: { token, refreshToken, user: result } };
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
        return { status: 400, error: "Refresh token is required" };
      }

      const storedToken = await prisma.refreshToken.findUnique({ where: { token: oldRefreshToken }, include: { user: true } });
      if (!storedToken || new Date() > storedToken.expiresAt) {
        return { status: 401, error: "Invalid or expired refresh token" };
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
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return { status: 404, error: "User not found" };
      return { status: 200, data: user };
    } catch (error) {
      return { status: 500, error: "Internal server error" };
    }
  }

  async generateTokens(user) {
    const token = generateToken({ id: user.id, email: user.email, name: user.name, type: "access" });
    const refreshToken = generateToken({ id: user.id, email: user.email, name: user.name, type: "refresh" }, "15d");

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      },
    });

    return { token, refreshToken };
  }
}

export default new AuthService();
