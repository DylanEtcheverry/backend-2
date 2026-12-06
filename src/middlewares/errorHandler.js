export function errorHandler(error, _req, res, _next) {
  console.error(error);
  res.status(500).json({
    status: 'error',
    message: 'Error interno del servidor',
  });
}