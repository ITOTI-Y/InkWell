import { CodedError } from "../failure.js";

export class NovelAiServiceUnavailableError extends CodedError {
  constructor(code: string, message: string) {
    super(code, message);
    this.name = "NovelAiServiceUnavailableError";
  }
}
