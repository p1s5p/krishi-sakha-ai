import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(data: any) {
    const { email, password, name, role } = data;
    
    // Check if user exists
    const existingUser = await this.prisma.users.findUnique({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await this.prisma.users.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || 'user',
      },
    });

    return this.generateToken(user);
  }

  async login(email: string, pass: string) {
    const user = await this.prisma.users.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(pass, user.password || '');
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateToken(user);
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.users.findUnique({ where: { email } });
    // Always respond with success to prevent user enumeration
    if (!user) {
      return { success: true, message: 'If an account with that email exists, a reset link has been sent.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.prisma.users.update({
      where: { email },
      data: {
        password_reset_token: token,
        password_reset_expires: expires,
      },
    });

    const isDev = process.env.NODE_ENV !== 'production';
    console.log(`[ForgotPassword] Reset token for ${email}: ${token}`);

    return {
      success: true,
      message: 'Password reset link generated.',
      ...(isDev && { reset_token: token }),
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.users.findFirst({
      where: {
        password_reset_token: token,
        password_reset_expires: { gte: new Date() },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Reset token is invalid or has expired.');
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await this.prisma.users.update({
      where: { id: user.id },
      data: {
        password: hashed,
        password_reset_token: null,
        password_reset_expires: null,
      },
    });

    return { success: true, message: 'Password has been reset successfully. You can now log in.' };
  }

  private generateToken(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
