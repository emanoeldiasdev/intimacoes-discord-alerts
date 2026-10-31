import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  INTIMACAO_ATRIBUIDA,
  IntimacaoAtribuidaEvent,
} from '../intimacoes/events/intimacao-atribuida.event.js';

@Injectable()
export class NotificacaoListener {
  private readonly logger = new Logger(NotificacaoListener.name);

  // async: true roda o listener depois da resposta, sem atrasar o POST
  @OnEvent(INTIMACAO_ATRIBUIDA, { async: true })
  handleIntimacaoAtribuida({
    intimacao,
    colaborador,
  }: IntimacaoAtribuidaEvent) {
    this.logger.log(
      `Processo ${intimacao.numeroProcesso} atribuído a ${colaborador.nome}`,
    );
  }
}
