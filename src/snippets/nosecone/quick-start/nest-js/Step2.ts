import { NestFactory } from "@nestjs/core";
import type { NextFunction, Request, Response } from "express";
import { nosecone } from "nosecone";
// @ts-expect-error: `AppModule` is your application's root module.
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set the Nosecone security headers on every response
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeaders(nosecone());
    next();
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
