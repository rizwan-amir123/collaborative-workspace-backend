import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';

@Global() // Makes it usable across other modules automatically
@Module({
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}
