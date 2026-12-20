import { NestFactory } from '@nestjs/core';
import { RequestMethod, ValidationPipe, VersioningType } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix('api', {
        exclude: [{ path: 'health', method: RequestMethod.GET }],
    });

    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,            // Buang properti di luar DTO
            forbidNonWhitelisted: true, // Tolak jika ada field asing
            transform: true,            // Konversi tipe otomatis (mis. string -> number)
        }),
    );

    await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();