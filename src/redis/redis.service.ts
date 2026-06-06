import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  public readonly client: Redis;

  constructor() {
    // Initialize the in-memory IORedis connection client using our environment parameter
    this.client = new Redis(process.env.REDIS_URL || '');
  }

  // Gracefully sever the persistent memory link when the backend cycles off
  onModuleDestroy() {
    this.client.disconnect();
  }
}
