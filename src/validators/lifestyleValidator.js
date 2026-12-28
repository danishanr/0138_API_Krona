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

const CATEGORY_VALUES = ['aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'];

const bodyRules = (isUpdate) => [
  textField('judul', { max: 100, rule: TEXT_RULES.itemName, isUpdate }),
  choiceField('kategori', CATEGORY_VALUES, { isUpdate }),
  optionalTextField('target', 255),
  optionalTextField('nilai', 100),
  // SRS 6.1.6: aktivitas boleh berupa rencana, jadi waktu boleh di masa depan.
  dateTimeField('waktu', { isUpdate, allowFuture: true }),
];

module.exports = {
  idParamValidator,
  listQueryValidator: [
    ...pageAndSearchRules,
    choiceQuery('kategori', CATEGORY_VALUES),
    ...dateRangeRules(),
  ],
  createLifestyleValidator: bodyRules(false),
  updateLifestyleValidator: [...idParamValidator, ...bodyRules(true)],
};