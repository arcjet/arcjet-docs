import { launchArcjet, moderateContent } from "@arcjet/guard";
import {
  BadRequestException,
  Body,
  Controller,
  Post,
  ServiceUnavailableException,
} from "@nestjs/common";

const arcjet = launchArcjet({ key: process.env.ARCJET_KEY! });
const moderate = moderateContent();

@Controller("messages")
export class MessagesController {
  @Post()
  async create(@Body() body: { message: string }) {
    const decision = await arcjet.guard({
      label: "message.received",
      rules: [moderate(body.message)],
    });

    if (decision.reason === "ERROR") {
      throw new ServiceUnavailableException("Content check could not complete");
    }

    if (decision.conclusion !== "ALLOW") {
      throw new BadRequestException("Message blocked by policy");
    }

    return { ok: true };
  }
}
