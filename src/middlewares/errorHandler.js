export function errorHandler(error, _req, res, _next) {
  console.error(error);
  const errorStatus = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus < 600
      ? errorStatus
      : 500;

  res.status(statusCode).json({
    status: 'error',
    message:
      statusCode >= 500
        ? 'Error interno del servidor'
        : error.message || 'Solicitud inválida',
  });
}