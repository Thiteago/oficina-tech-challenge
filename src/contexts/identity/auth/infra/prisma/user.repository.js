import prisma from "../../../../../shared/infra/database/prisma.js";
import bcrypt from "bcryptjs";
import { verifyToken } from "../../../../../shared/auth/jwt.service.js";
import { User } from "../../domain/entities/user.entity.js";

export class UserRepository {
  async findByEmail(email) {
    const user = await prisma.user.findUnique({ where: { email } });
    return user ? new User(user) : null;
  }

  async create(data) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({ data: { ...data, password: passwordHash } });
    return new User(user);
  }

  async update(userId, data) {
    const user = await this.findById(userId);
    if(!data) return user;

    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data,
    });
    return new User(updatedUser);
  }

  async findById(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    return user ? new User(user) : null;
  }

  async findAll(){
    const users = await prisma.user.findMany();
    return users.map(user => new User(user)) || [];
  }

  async findByToken(token) {
    const storedToken = await prisma.refreshToken.findUnique({ where: { token }, include: { user: true } });
    if(!storedToken){
      try {
        const decoded = verifyToken(token);
        const user = await this.findById(decoded.id);
        return user ? new User(user) : null;
      } catch (error) {
        console.error(error)
        return null;
      }
    }
    return storedToken ? new User(storedToken.user) : null;
  }

  async findByEmailAndPassword(email, password) {
    const user = await this.findByEmail(email);
    if (user && await bcrypt.compare(password, user.password)) {
      return user;
    }
    return null;
  }

  async restore(id) {
    return await prisma.user.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
  }

  async softDelete(id) {
    return await prisma.user.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  }

  async delete(id) {
    return await prisma.user.delete({
      where: { id },
    });
  }
}
