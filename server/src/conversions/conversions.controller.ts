import { Body, Controller, Get, Post } from '@nestjs/common';
import { type ConversionResponse, ConversionsService } from './conversions.service.js';

@Controller('api/conversions')
export class ConversionsController {
  constructor(private readonly conversions: ConversionsService) {}

  @Post()
  create(@Body('km') km: unknown): Promise<ConversionResponse> {
    return this.conversions.create(km);
  }

  @Get()
  latest(): Promise<ConversionResponse[]> {
    return this.conversions.latest();
  }
}
