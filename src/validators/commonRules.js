const { body, param, query } = require('express-validator');

const MAX_ID = 2147483647;
const MIN_DATE = '2000-01-01';
const MAX_DATE = '2100-12-31';
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
const CLOCK_TOLERANCE_MS = 5 * 60 * 1000;

// \p{L} = huruf, \p{M} = tanda pada huruf, \p{N} = angka.
// Bagian (?=...) mewajibkan minimal satu huruf, jadi "---" dan "2424" ditolak.
const TEXT_RULES = {
  personName: {
    pattern: /^(?=.*\p{L})[\p{L}\p{M} .,'’()-]+$/u,
    message: "hanya boleh berisi huruf, spasi, dan tanda . , ' ( ) -",
  },
  itemName: {
    pattern: /^(?=.*\p{L})[\p{L}\p{M}\p{N} .,'’()/&+%-]+$/u,
    message: "harus mengandung huruf dan hanya boleh berisi huruf, angka, spasi, dan tanda . , ' ( ) / & + % -",
  },
  dosage: {
    pattern: /^(?=.*[\p{L}×])[\p{L}\p{M}\p{N} .,:()/+%×-]+$/u,
    message: 'harus mengandung huruf tanpa karakter khusus, misalnya 5 mg atau 1x sehari',
  },
  instruction: {
    pattern: /\p{L}/u,
    message: 'harus mengandung huruf',
  },
};

const isIsoDate = (value) => {
  const day = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return (
    ISO_DATE_PATTERN.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    day.toISOString().startsWith(value.slice(0, 10)) // menolak 30 Februari
  );
};

const isSingleValue = (value) => typeof value !== 'object';
const collapseSpaces = (value) => value.trim().replace(/\s+/g, ' ');

// Data baru wajib diisi. Saat mengubah data, field yang tidak dikirim dilewati.
const startField = (field, isUpdate) =>
  isUpdate
    ? body(field).optional()
    : body(field).exists({ values: 'null' }).withMessage(`${field} wajib diisi`).bail();

const textField = (field, { max, min = 1, rule, isUpdate = false }) => {
  const chain = startField(field, isUpdate)
    .isString().withMessage(`${field} harus berupa teks`).bail()
    .customSanitizer(collapseSpaces)
    .notEmpty().withMessage(`${field} wajib diisi`).bail()
    .isLength({ min, max }).withMessage(
      min > 1 ? `${field} harus ${min} sampai ${max} karakter` : `${field} maksimal ${max} karakter`
    ).bail();

  return rule ? chain.matches(rule.pattern).withMessage(`${field} ${rule.message}`) : chain;
};

const optionalTextField = (field, max) =>
  body(field)
    .optional({ values: 'null' })
    .isString().withMessage(`${field} harus berupa teks`).bail()
    .trim()
    .isLength({ max }).withMessage(`${field} maksimal ${max} karakter`);

const checkInteger = (chain, field, min, max) =>
  chain
    .custom(isSingleValue).withMessage(`${field} harus berupa satu angka`).bail()
    .isInt({ min, max }).withMessage(`${field} harus bilangan bulat ${min} sampai ${max}`)
    .toInt();

const integerField = (field, { min, max, isUpdate = false }) =>
  checkInteger(startField(field, isUpdate), field, min, max);

const optionalIntegerField = (field, { min, max }) =>
  checkInteger(body(field).optional({ values: 'null' }), field, min, max);

const choiceField = (field, values, { isUpdate = false } = {}) =>
  startField(field, isUpdate)
    .custom(isSingleValue).withMessage(`${field} harus berupa satu pilihan`).bail()
    .isIn(values).withMessage(`${field} harus salah satu dari: ${values.join(', ')}`);

const checkDate = (chain, field) =>
  chain
    .isString().withMessage(`${field} harus berupa teks`).bail()
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage(`${field} harus berformat YYYY-MM-DD`).bail()
    .custom((value) => value >= MIN_DATE && value <= MAX_DATE)
    .withMessage(`${field} harus antara ${MIN_DATE} dan ${MAX_DATE}`);

const dateField = (field, { isUpdate = false } = {}) =>
  checkDate(startField(field, isUpdate), field);

const optionalDateField = (field) =>
  checkDate(body(field).optional({ values: 'null' }), field);

const dateTimeField = (field, { isUpdate = false, allowFuture = false } = {}) => {
  const chain = startField(field, isUpdate)
    .isString().withMessage(`${field} harus berupa teks`).bail()
    .custom(isIsoDate).withMessage(`${field} harus berformat ISO8601`).bail()
    .custom((value) => value.slice(0, 10) >= MIN_DATE && value.slice(0, 10) <= MAX_DATE)
    .withMessage(`${field} harus antara ${MIN_DATE} dan ${MAX_DATE}`).bail();

  if (!allowFuture) {
    chain
      .custom((value) => new Date(value).getTime() <= Date.now() + CLOCK_TOLERANCE_MS)
      .withMessage(`${field} tidak boleh di masa depan`).bail();
  }

  return chain.toDate();
};

const idParamValidator = [
  param('id')
    .isInt({ min: 1, max: MAX_ID })
    .withMessage('ID harus berupa bilangan bulat positif')
    .toInt(),
];

const pageAndSearchRules = [
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100000 })
    .withMessage('page harus bilangan bulat 1 sampai 100000'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('limit harus bilangan bulat antara 1 dan 100'),
  query('search')
    .optional({ values: 'falsy' })
    .isString().withMessage('search harus berupa teks').bail()
    .trim()
    .isLength({ max: 100 }).withMessage('search maksimal 100 karakter'),
];

const choiceQuery = (field, values) =>
  query(field)
    .optional({ values: 'falsy' })
    .custom(isSingleValue).withMessage(`${field} harus berupa satu pilihan`).bail()
    .isIn(values).withMessage(`${field} harus salah satu dari: ${values.join(', ')}`);

const isRangeInOrder = (endDate, { req }) =>
  !req.query.startDate || new Date(req.query.startDate) <= new Date(endDate);

const rangeQuery = (field, dateOnly) => {
  const chain = query(field)
    .optional({ values: 'falsy' })
    .isString().withMessage(`${field} harus berupa satu tanggal`).bail();

  return dateOnly
    ? chain.isDate({ format: 'YYYY-MM-DD', strictMode: true })
        .withMessage(`${field} harus berformat YYYY-MM-DD`).bail()
    : chain.custom(isIsoDate)
        .withMessage(`${field} harus berformat ISO8601 (mis. 2026-12-23)`).bail();
};

const dateRangeRules = ({ dateOnly = false } = {}) => [
  rangeQuery('startDate', dateOnly),
  rangeQuery('endDate', dateOnly)
    .custom(isRangeInOrder)
    .withMessage('endDate tidak boleh lebih awal dari startDate'),
];

module.exports = {
  MAX_ID,
  TEXT_RULES,
  textField,
  optionalTextField,
  integerField,
  optionalIntegerField,
  choiceField,
  dateField,
  optionalDateField,
  dateTimeField,
  idParamValidator,
  pageAndSearchRules,
  choiceQuery,
  dateRangeRules,
};