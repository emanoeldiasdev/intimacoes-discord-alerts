import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { CreateIntimacaoDto } from './dto/create-intimacao.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Intimacao } from './entities/intimacao.entity.js';
import { QueryFailedError, Repository } from 'typeorm';
import { DistribuicaoService } from '../distribuicao/distribuicao.service.js';

// Código de erro do Postgres para violação de UNIQUE
const UNIQUE_VIOLATION = '23505';

@Injectable()
export class IntimacoesService {
  private readonly logger = new Logger(IntimacoesService.name);

  constructor(
    @InjectRepository(Intimacao)
    private readonly intimacaoRepository: Repository<Intimacao>,
    private readonly distribuicaoService: DistribuicaoService,
  ) {}

  async create(dto: CreateIntimacaoDto) {
    const colaborador = await this.distribuicaoService.escolherColaborador();
    if (!colaborador) {
      this.logger.warn(
        `Nenhum colaborador ativo: processo ${dto.numeroProcesso} ficará sem atribuição`,
      );
    }

    const intimacao = this.intimacaoRepository.create({ ...dto, colaborador });

    try {
      return await this.intimacaoRepository.save(intimacao);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === UNIQUE_VIOLATION
      ) {
        throw new ConflictException(
          `Já existe uma intimação para o processo ${dto.numeroProcesso}`,
        );
      }
      throw error;
    }
  }

  findAll() {
    return this.intimacaoRepository.find({
      relations: { colaborador: true },
      order: { id: 'ASC' },
    });
  }
}
