import { Module } from '@nestjs/common';
import { NotificacaoListener } from './notificacao.listener.js';

@Module({
  providers: [NotificacaoListener],
})
export class NotificacaoModule {}
