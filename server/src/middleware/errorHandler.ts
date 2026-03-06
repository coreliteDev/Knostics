import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

export interface ApiError {
  error: string;
  details?: Record<string, unknown>;
}

export function errorHandler(
  err: FastifyError,
  _req: FastifyRequest,
  reply: FastifyReply
) {
  const status = err.statusCode ?? 500;

  if (status === 500) {
    console.error(err);
  }

  const payload: ApiError = {
    error: status === 500 ? 'Internal server error' : (err.message ?? 'Unknown error'),
  };

  if (err.validation) {
    payload.details = { validation: err.validation };
  } else if ('details' in err && err.details) {
    payload.details = err.details as Record<string, unknown>;
  }

  return reply.status(status).send(payload);
}
