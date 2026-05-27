export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(message = 'Recurso nao encontrado') {
  return new HttpError(404, message);
}

export function handleError(error, _req, res, _next) {
  if (error.name === 'ZodError') {
    return res.status(400).json({
      message: 'Dados invalidos',
      issues: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message
      }))
    });
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({ message: 'Erro interno do servidor' });
}
