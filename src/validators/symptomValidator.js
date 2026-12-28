const {
  TEXT_RULES,
  textField,
  optionalTextField,
  choiceField,
  dateTimeField,
  idParamValidator,
  pageAndSearchRules,
  choiceQuery,
  dateRangeRules,
} = require('./commonRules');

const SEVERITY_VALUES = ['ringan', 'sedang', 'berat'];

const bodyRules = (isUpdate) => [
  textField('nama_gejala', { max: 100, rule: TEXT_RULES.itemName, isUpdate }),
  choiceField('tingkat_keparahan', SEVERITY_VALUES, { isUpdate }),
  dateTimeField('waktu', { isUpdate }),
  optionalTextField('catatan', 2000),
];

module.exports = {
  idParamValidator,
  listQueryValidator: [
    ...pageAndSearchRules,
    choiceQuery('tingkat_keparahan', SEVERITY_VALUES),
    ...dateRangeRules(),
  ],
  createSymptomValidator: bodyRules(false),
  updateSymptomValidator: [...idParamValidator, ...bodyRules(true)],
};