import { openai } from "@ai-sdk/openai";
import {
  ARCJET,
  type ArcjetNest,
  ArcjetModule,
  detectPromptInjection,
  shield,
} from "@arcjet/nest";
import {
  Body,
  Controller,
  HttpException,
  HttpStatus,
  Inject,
  Module,
  Post,
  Req,
} from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { generateText } from "ai";
import type { Request } from "express";

// This would normally go in your controller file, such as:
// src/chat/chat.controller.ts
@Controller("chat")
export class ChatController {
  constructor(@Inject(ARCJET) private readonly arcjet: ArcjetNest) {}

  @Post()
  async chat(@Req() req: Request, @Body() body: { message?: unknown }) {
    const message = body?.message;

    if (typeof message !== "string" || message.length === 0) {
      throw new HttpException("Message is required", HttpStatus.BAD_REQUEST);
    }

    const decision = await this.arcjet
      .withRule(
        // Detect prompt injection attacks before they reach your AI model
        detectPromptInjection({
          mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
        }),
      )
      .protect(req, { detectPromptInjectionMessage: message });

    // Deny detected prompt injections, text over 128 KiB, and any other denial.
    if (decision.isDenied()) {
      if (decision.reason.isPromptInjection()) {
        console.warn("Request blocked due to prompt injection");
        throw new HttpException(
          "Prompt injection detected – rephrase your message",
          HttpStatus.FORBIDDEN,
        );
      }
      throw new HttpException("Forbidden", HttpStatus.FORBIDDEN);
    }

    // Fail closed when Arcjet couldn't complete the check.
    if (decision.isErrored()) {
      console.warn("Arcjet error", decision.reason.message);
      throw new HttpException(
        "Service unavailable",
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    // Arcjet approved – call your AI provider
    const result = await generateText({
      model: openai("gpt-4o"),
      prompt: message,
    });

    return { text: result.text };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ArcjetModule.forRoot({
      isGlobal: true,
      key: process.env.ARCJET_KEY!, // Get your Arcjet key from https://console.arcjet.com
      rules: [
        // Shield protects against common web attacks such as SQL injection
        shield({ mode: "LIVE" }),
      ],
    }),
  ],
  controllers: [ChatController],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}
bootstrap();
