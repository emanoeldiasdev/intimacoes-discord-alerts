import { PartialType } from '@nestjs/mapped-types';
import { CreateColaboradorDto } from './create-colaborador.dto.js';

export class UpdateColaboradorDto extends PartialType(CreateColaboradorDto) {}
