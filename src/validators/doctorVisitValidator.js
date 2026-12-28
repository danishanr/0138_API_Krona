const {
  TEXT_RULES,
  textField,
  optionalTextField,
  optionalIntegerField,
  dateField,
  idParamValidator,
  pageAndSearchRules,
  dateRangeRules,
} = require('./commonRules');

const bodyRules = (isUpdate) => [
  textField('nama_dokter', { max: 100, rule: TEXT_RULES.personName, isUpdate }),
  dateField('tanggal', { isUpdate }),
  optionalIntegerField('target_sistolik', { min: 40, max: 300 }),
  optionalIntegerField('target_diastolik', { min: 30, max: 200 }),
  optionalTextField('catatan', 2000),
];

module.exports = {
  idParamValidator,
  listQueryValidator: [...pageAndSearchRules, ...dateRangeRules({ dateOnly: true })],
  createDoctorVisitValidator: bodyRules(false),
  updateDoctorVisitValidator: [...idParamValidator, ...bodyRules(true)],
};