import { Controller, Get, Post, Body } from '@nestjs/common';
import { IntimacoesService } from './intimacoes.service.js';
import { CreateIntimacaoDto } from './dto/create-intimacao.dto.js';

@Controller('intimacoes')
export class IntimacoesController {
  constructor(private readonly intimacoesService: IntimacoesService) {}

  @Post()
  create(@Body() dto: CreateIntimacaoDto) {
    return this.intimacoesService.create(dto);
  }

  @Get()
  findAll() {
    return this.intimacoesService.findAll();
  }
}
