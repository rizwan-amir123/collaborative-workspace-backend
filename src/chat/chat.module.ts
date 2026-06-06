import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    // Register JwtModule here exactly as we did in AuthModule so it can read keys
    JwtModule.register({
      secret: 'SUPER_SECRET_KEY_CHANGE_THIS_LATER',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  providers: [ChatGateway],
})
export class ChatModule {}
