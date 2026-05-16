import { HttpException, HttpStatus } from '@nestjs/common';

export class ShadowGateError extends HttpException {
  constructor(completed: number, required: number) {
    super(
      `Shadow gate not passed: ${completed}/${required} trades`,
      HttpStatus.FORBIDDEN,
    );
  }
}

export class ProviderMismatchError extends HttpException {
  constructor(strategy: string, requiredProvider: string) {
    super(
      `Strategy ${strategy} requires provider ${requiredProvider}`,
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class RiskLimitError extends HttpException {
  constructor(reason: string) {
    super(`Risk limit exceeded: ${reason}`, HttpStatus.FORBIDDEN);
  }
}
