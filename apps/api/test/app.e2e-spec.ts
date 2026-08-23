import request from "supertest";

import type { INestApplication } from "@nestjs/common";
import { Test, type TestingModule } from "@nestjs/testing";

import { setupNestApp } from "./../src/app.js";
import { AppModule } from "./../src/app.module.js";

describe("AppController (e2e)", () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupNestApp(app as never);
    await app.init();
  });

  it("/api/v1 (GET)", () => {
    return request(app.getHttpServer()).get("/api/v1").expect(200).expect("Hello World!");
  });

  afterEach(async () => {
    await app.close();
  });
});
