const {
  optionalTextField,
  integerField,
  dateTimeField,
  idParamValidator,
  pageAndSearchRules,
  dateRangeRules,
} = require('./commonRules');

const bodyRules = (isUpdate) => [
  integerField('sistolik', { min: 40, max: 300, isUpdate }),
  integerField('diastolik', { min: 30, max: 200, isUpdate }),
  dateTimeField('waktu', { isUpdate }),
  optionalTextField('catatan', 2000),
];

module.exports = {
  idParamValidator,
  listQueryValidator: [...pageAndSearchRules, ...dateRangeRules()],
  createBloodPressureValidator: bodyRules(false),
  updateBloodPressureValidator: [...idParamValidator, ...bodyRules(true)],
};