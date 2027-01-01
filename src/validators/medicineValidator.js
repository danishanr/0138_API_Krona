const { query } = require('express-validator');
const {
  MAX_ID,
  TEXT_RULES,
  textField,
  integerField,
  choiceField,
  dateField,
  optionalDateField,
  idParamValidator,
  pageAndSearchRules,
  choiceQuery,
} = require('./commonRules');

const STATUS_VALUES = ['aktif', 'selesai', 'dihentikan'];

const bodyRules = (isUpdate) => [
  integerField('id_kontrol', { min: 1, max: MAX_ID, isUpdate }),
  textField('nama_obat', { max: 100, rule: TEXT_RULES.itemName, isUpdate }),
  textField('dosis', { max: 100, rule: TEXT_RULES.dosage, isUpdate }),
  textField('frekuensi', { max: 100, rule: TEXT_RULES.dosage, isUpdate }),
  textField('aturan_penggunaan', { max: 255, rule: TEXT_RULES.instruction, isUpdate }),
  dateField('tanggal_mulai', { isUpdate }),
  optionalDateField('tanggal_akhir'),
  // Status boleh tidak dikirim. Nilai bawaannya "aktif" dari model Obat.
  choiceField('status', STATUS_VALUES, { isUpdate: true }),
];

module.exports = {
  idParamValidator,
  listQueryValidator: [
    ...pageAndSearchRules,
    choiceQuery('status', STATUS_VALUES),
    query('id_kontrol')
      .optional({ values: 'falsy' })
      .isInt({ min: 1, max: MAX_ID })
      .withMessage('id_kontrol harus berupa bilangan bulat positif')
      .toInt(),
  ],
  createMedicineValidator: bodyRules(false),
  updateMedicineValidator: [...idParamValidator, ...bodyRules(true)],
};