import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove unknown fields
      forbidNonWhitelisted: false, // throw error if extra fields exist
      transform: true, // auto transform payloads to DTO class
      transformOptions: {
        enableImplicitConversion: true, // convert string to number automatically
      },
      // exceptionFactory: (errors: {property: string; constraints: any}[]) => {
      //   const messages = errors.map((err) => ({
      //     field: err.property,
      //     errors: Object.values(err.constraints),
      //   }));
      //   return new BadRequestException(messages);
      // },
    }),
  );
  app.use(cookieParser()); // Apply the cookie-parser middleware
  // Enable URI versioning
  app.enableVersioning({
    type: VersioningType.URI,
    // defaultVersion: '1',
  });
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
