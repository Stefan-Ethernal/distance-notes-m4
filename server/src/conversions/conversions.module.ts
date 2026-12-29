import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConversionsController } from './conversions.controller.js';
import { ConversionsService } from './conversions.service.js';

@Module({
  controllers: [ConversionsController],
  providers: [ConversionsService, PrismaService],
})
export class ConversionsModule {}
