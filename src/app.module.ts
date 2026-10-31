import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ColaboradorModule } from './colaborador/colaborador.module.js';
import { IntimacoesModule } from './intimacoes/intimacoes.module.js';
import { NotificacaoModule } from './notificacao/notificacao.module.js';

@Module({
  imports: [
    // Lê o .env e deixa o ConfigService disponível em todos os módulos
    ConfigModule.forRoot({ isGlobal: true }),

    // Liga o barramento de eventos (EventEmitter2) para a aplicação toda
    EventEmitterModule.forRoot(),

    // forRootAsync: espera o ConfigService ficar pronto antes de montar a conexão
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        username: config.getOrThrow<string>('DB_USER'),
        password: config.getOrThrow<string>('DB_PASS'),
        database: config.getOrThrow<string>('DB_NAME'),
        // Registra automaticamente as entities declaradas com TypeOrmModule.forFeature()
        autoLoadEntities: true,
        // Cria/altera as tabelas a partir das entities. Ótimo para treino, PROIBIDO em produção
        synchronize: true,
      }),
    }),

    ColaboradorModule,

    IntimacoesModule,

    NotificacaoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
