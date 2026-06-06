import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // <-- Makes this exported provider globally visible to other modules
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // <-- Crucial: This exposes the service to the outside world
})
export class PrismaModule {}
