import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  // NestJS Dependency Injection automatically hands us our Prisma and JWT tools here
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService
  ) {}

  async register(body: any) {
    const { email, password, name } = body;

    // 1. Check if user already exists
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('Email already in use'); // <-- NestJS automatically turns this into a clean HTTP 400 error
    }

    // 2. Encrypt the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Save user to Postgres via Prisma
    const user = await this.prisma.user.create({
      data: { email, name, password: hashedPassword },
    });

    // 4. Return user info without the sensitive password string
    const { password: _, ...result } = user;
    return result;
  }

  async login(body: any) {
    const { email, password } = body;

    // 1. Find user by email
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials'); // <-- Automatically maps to HTTP 401
    }

    // 2. Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 3. Create a JWT payload containing user details
    const payload = { sub: user.id, email: user.email };
    
    return {
      access_token: this.jwtService.sign(payload, { secret: 'SUPER_SECRET_KEY_CHANGE_THIS_LATER' }), // Usually loaded via ConfigService from .env
    };
  }
}
