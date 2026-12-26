import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptor/response.interceptor.js';
import { GlobalFiltersFilter } from './common/filters/global-filters.filter.js';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
let port = process.env.SERVER_PORT;
const SERVER_HOST = process.env.SERVER_HOST
async function bootstrap() {
  const logger = new Logger("Main File")
  try {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.enableCors({
      origin: [
        'http://localhost:3000',
        'http://10.71.149.31:3000',
        'http://192.168.0.95:3000'
      ],
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      credentials: true,
    });
    app.useSecurityHeaders()
    app.use(cookieParser());
    app.setGlobalPrefix("api", {
      exclude: ['/health']
    })
    app.useGlobalPipes(new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory(validationError) {
        let errors: Record<string, string> = {}
        for (const error of validationError) {
          errors[error.property] = Object.values(error.constraints ?? {})[0];
        }
        return new BadRequestException({
          message: "Validation failed",
          errors
        })
      },
    }))

    app.enableShutdownHooks()
    app.useGlobalInterceptors(new ResponseInterceptor())
    app.useGlobalFilters(new GlobalFiltersFilter())
    app.useStaticAssets(join(process.cwd(), "uploads"), {
      prefix: "/media/"
    });
    await app.listen(port ?? 3000, SERVER_HOST as string);
    logger.log(`Application listening in port: http://${SERVER_HOST}:${port}`)
  } catch (error) {
    console.log('Applications bootstrap error', error)
    process.exit(1)
  }
}
await bootstrap();
