import * as dotenv from 'dotenv';
dotenv.config(); // Ensure our environment variables load first

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Enable Global Validation Pipes
  // This automatically stops bad JSON inputs before they ever touch your controllers or services!
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Automatically strips out unrecognized properties sent maliciously
      transform: true, // Automatically converts network strings into proper numbers/booleans where required
    }),
  );

  // 2. Enable CORS (Cross-Origin Resource Sharing)
  // This lets your future mobile apps or web frontends talk to this backend cleanly
  app.enableCors();

  // 3. Configure the Swagger Document Generator
  const config = new DocumentBuilder()
    .setTitle('Collaborative Workspace API')
    .setDescription('The core real-time backend API documentation for our collaborative workspace application.')
    .setVersion('1.0')
    .addBearerAuth() // Adds a lock button in the UI so you can paste your JWT token to test protected routes
    .build();

  const document = SwaggerModule.createDocument(app, config);
  
  // This maps the documentation dashboard to: http://localhost:3000/api
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\n🪐 Backend Application is running smoothly!`);
  console.log(`📚 Interactive API Docs available at: http://localhost:${port}/api\n`);
}
bootstrap();
