const { ConnectionError } = require('sequelize');

const CLIENT_ERROR_MESSAGES = {
  'entity.parse.failed': 'Format JSON tidak valid.',
  'entity.too.large': 'Ukuran data yang dikirim terlalu besar.',
};

const getErrorResponse = (err) => {
  if (err instanceof ConnectionError) {
    return { statusCode: 503, message: 'Database sedang tidak dapat diakses. Coba beberapa saat lagi.' };
  }

  const statusCode = err.statusCode || err.status || 500;
  if (statusCode >= 400 && statusCode < 500) {
    return { statusCode, message: CLIENT_ERROR_MESSAGES[err.type] || 'Permintaan tidak valid.' };
  }

  return { statusCode: 500, message: 'Terjadi kesalahan pada server.' };
};

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const { statusCode, message } = getErrorResponse(err);

  if (statusCode >= 500) {
    console.error(err);
  }

  return res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;