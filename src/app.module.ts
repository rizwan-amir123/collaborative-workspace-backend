import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { WorkspaceModule } from './workspace/workspace.module';
import { ChatModule } from './chat/chat.module';
import { ChannelModule } from './channel/channel.module';
import { RedisModule } from './redis/redis.module';
import { DocumentModule } from './document/document.module';

@Module({
  imports: [PrismaModule, RedisModule, AuthModule, WorkspaceModule, ChannelModule, ChatModule, DocumentModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
