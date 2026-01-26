import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    
    // Enable CORS
    app.enableCors({
        origin: process.env.FRONTEND_URL || 'http://localhost:4200',
        credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // Global interceptors
    app.useGlobalInterceptors(new TransformInterceptor());

    // Global exception filter
    app.useGlobalFilters(new GlobalExceptionFilter());

    // Swagger documentation
    const config = new DocumentBuilder()
        .setTitle('CEPEX Marketplace API')
        .setDescription('API documentation for CEPEX Marketplace - Matching Tunisian exporters with importers worldwide')
        .setVersion('1.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                name: 'JWT',
                description: 'Enter JWT token',
                in: 'header',
            },
            'JWT-auth',
        )
        .addTag('auth', 'Authentication endpoints')
        .addTag('companies', 'Company management')
        .addTag('deals', 'Deal management')
        .addTag('meetings', 'Meeting scheduling and voting')
        .addTag('matching', 'AI-powered matchmaking')
        .addTag('documents', 'Document upload and OCR')
        .addTag('feed', 'Social feed and notifications')
        .addTag('dashboard', 'Dashboard data')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });

    await app.listen(3000);
    console.log(`🚀 Application is running on: http://localhost:3000`);
    console.log(`📚 Swagger documentation: http://localhost:3000/api`);
}
bootstrap();
