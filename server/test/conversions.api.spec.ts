import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

let app: INestApplication;
let prisma: PrismaService;

const post = (body: object) => request(app.getHttpServer()).post('/api/conversions').send(body);
const list = () => request(app.getHttpServer()).get('/api/conversions');

beforeAll(async () => {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = module.createNestApplication({ logger: false });
  await app.init();
  prisma = app.get(PrismaService);
});

afterAll(() => app?.close());

beforeEach(async () => {
  // Guards against ever emptying the real table if the test setup changes.
  expect(process.env.DATABASE_URL).toContain('schema=test_api');
  await prisma.conversion.deleteMany();
});

describe('POST /api/conversions', () => {
  it('answers 201 with the stored conversion', async () => {
    const response = await post({ km: '12.5' }).expect(201);

    expect(response.body).toEqual({
      id: expect.any(Number),
      km: '12.5',
      miles: '7.77',
      createdAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/),
    });
    expect((await list()).body).toEqual([response.body]);
  });

  it.each([
    ['12.50', '12.5'],
    ['007', '7'],
  ])('answers %s in its plain form %s', async (km, plain) => {
    expect((await post({ km }).expect(201)).body.km).toBe(plain);
    expect((await list()).body[0].km).toBe(plain);
  });

  it('keeps the largest accepted value exact', async () => {
    const response = await post({ km: '999999.99' }).expect(201);
    expect(response.body).toMatchObject({ km: '999999.99', miles: '621370.99' });
  });

  it.each([
    [{ km: '' }],
    [{ km: 'abc' }],
    [{ km: '-1' }],
    [{ km: '1.234' }],
    [{ km: '1234567' }],
    [{ km: '1,5' }],
    [{ km: 12.5 }],
    [{ km: null }],
    [{ km: ['1'] }],
    [{}],
    [[]],
  ])('answers 400 and stores nothing for %j', async (body) => {
    const response = await post(body).expect(400);

    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
    expect(await prisma.conversion.count()).toBe(0);
  });

  it('answers 400 when there is no body', async () => {
    const response = await request(app.getHttpServer()).post('/api/conversions').expect(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('answers 400 for malformed JSON', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/conversions')
      .set('Content-Type', 'application/json')
      .send('{"km":')
      .expect(400);
    expect(response.body).toEqual({ code: 'VALIDATION_ERROR', message: expect.any(String) });
  });
});

describe('GET /api/conversions', () => {
  it('answers an empty list when nothing was converted', async () => {
    expect((await list().expect(200)).body).toEqual([]);
  });

  it('answers the last 10, newest first', async () => {
    for (let km = 1; km <= 12; km++) {
      await post({ km: String(km) }).expect(201);
    }
    const response = await list().expect(200);
    expect(response.body.map((conversion: { km: string }) => conversion.km)).toEqual([
      '12',
      '11',
      '10',
      '9',
      '8',
      '7',
      '6',
      '5',
      '4',
      '3',
    ]);
  });
});

describe('errors', () => {
  it('answers an unknown route with the same error shape', async () => {
    const response = await request(app.getHttpServer()).get('/api/unknown').expect(404);
    expect(response.body).toEqual({ code: 'NOT_FOUND', message: expect.any(String) });
  });

  it('hides the cause of an unexpected failure', async () => {
    const failure = vi
      .spyOn(prisma.conversion, 'findMany')
      .mockRejectedValueOnce(new Error('secret detail'));
    const response = await list().expect(500);
    failure.mockRestore();
    expect(response.body.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(response.body)).not.toContain('secret detail');
  });
});
