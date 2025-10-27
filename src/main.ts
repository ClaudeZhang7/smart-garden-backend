import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  const config = new DocumentBuilder()
    .setTitle('Smart Garden API')
    .setDescription('Smart Garden Manager est une API RESTful permettant de gérer un jardin intelligent. \n\n Cette API offre des fonctionnalités pour l\'authentification sécurisée des utilisateurs, la gestion des profils, la création et la gestion des jardins, des plantes, des arrosages, ainsi que leurs besoins spécifiques. \n\n L’API est conçue pour faciliter le suivi, la planification et l’entretien des plantes, tout en garantissant une structure modulaire et sécurisée grâce à l’utilisation de JWT pour l’authentification.')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      in: 'header',
    })
    .addTag('smart-garden')
    .addTag('App', 'Point d’entrée principal de l’API')
    .addTag('Users', 'Gérer les profils utilisateurs : créer, récupérer, mettre à jour et supprimer un compte utilisateur')
    .addTag('Auth', 'Se connecter, et gérer le mot de passe')
    .addTag('Email', 'Envoyer un email de test via Mailtrap')
    .addTag('Gardens', 'Gérer les jardins')
    .addTag('Plants', 'Gérer les plantes')
    .addTag('Plant Needs', 'Gérer les besoins spécifiques des espèces de plantes')
    .addTag('Waterings', 'Planifier et enregistrer des arrosages pour les plantes')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();