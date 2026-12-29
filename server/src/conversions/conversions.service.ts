import { BadRequestException, Injectable } from '@nestjs/common';
import type { Conversion } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { KM_PATTERN, kmToMiles } from './km-to-miles.js';

const HISTORY_SIZE = 10;

export interface ConversionResponse {
  id: number;
  km: string;
  miles: string;
  createdAt: string;
}

@Injectable()
export class ConversionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(km: unknown): Promise<ConversionResponse> {
    if (typeof km !== 'string' || !KM_PATTERN.test(km)) {
      throw new BadRequestException(
        'Enter kilometres as a number from 0 to 999999.99, with at most 2 decimals and a point as the decimal separator.',
      );
    }
    const conversion = await this.prisma.conversion.create({ data: { km, miles: kmToMiles(km) } });
    return toResponse(conversion);
  }

  async latest(): Promise<ConversionResponse[]> {
    // The id grows with every insert, so it orders conversions made in the same millisecond too.
    const conversions = await this.prisma.conversion.findMany({
      orderBy: { id: 'desc' },
      take: HISTORY_SIZE,
    });
    return conversions.map(toResponse);
  }
}

function toResponse({ id, km, miles, createdAt }: Conversion): ConversionResponse {
  return {
    id,
    km: km.toString(),
    miles: miles.toFixed(2),
    createdAt: createdAt.toISOString(),
  };
}
