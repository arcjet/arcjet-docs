import { NestFactory } from "@nestjs/core";
import { nosecone } from "nosecone";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set the Nosecone security headers on every response
  app.use((req, res, next) => {
    res.setHeaders(nosecone());
    next();
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
