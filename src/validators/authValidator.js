const { body } = require('express-validator');
const { TEXT_RULES, textField } = require('./commonRules');

const BCRYPT_MAX_BYTES = 72;

const emailField = () =>
  body('email')
    .isString().withMessage('Email wajib diisi').bail()
    .customSanitizer((value) => value.trim().toLowerCase())
    .notEmpty().withMessage('Email wajib diisi').bail()
    .isEmail().withMessage('Format email tidak valid')
    .isLength({ max: 150 }).withMessage('Email maksimal 150 karakter');

const registerValidator = [
  textField('nama', { min: 2, max: 100, rule: TEXT_RULES.personName }),
  emailField(),
  body('password')
    .isString().withMessage('Password wajib diisi').bail()
    .notEmpty().withMessage('Password wajib diisi').bail()
    .custom((value) => value.length >= 8 && Buffer.byteLength(value) <= BCRYPT_MAX_BYTES)
    .withMessage('Password harus 8 sampai 72 karakter').bail()
    .matches(/^(?=.*\p{L})(?=.*\d)/u)
    .withMessage('Password harus mengandung huruf dan angka'),
];

const loginValidator = [
  emailField(),
  body('password')
    .isString().withMessage('Password wajib diisi').bail()
    .notEmpty().withMessage('Password wajib diisi'),
];

const refreshValidator = [
  body('refreshToken')
    .isString().withMessage('refreshToken harus berupa teks').bail()
    .notEmpty().withMessage('refreshToken wajib diisi'),
];

module.exports = {
  registerValidator,
  loginValidator,
  refreshValidator,
};