import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth') // <-- Maps this entire class to routing prefix: http://localhost:3000/auth
export class AuthController {
  constructor(private readonly authService: AuthService) {}

	@Post('register')
  register(@Body() createAuthDto: CreateAuthDto) {
    // Pass the single DTO object directly to match the service's expected argument count
    return this.authService.register(createAuthDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) { // <-- Bind Swagger schema to the request body
    // Pass the typed fields directly down to your validation logic
    return this.authService.login(loginDto);
  }
}
