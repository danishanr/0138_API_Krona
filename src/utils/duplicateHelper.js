const { Op } = require('sequelize');

// currentId diisi saat mengubah data, supaya data tidak dianggap duplikat dirinya sendiri.
const isDuplicate = async (Model, where, currentId) => {
  const conditions = { ...where };
  if (currentId) {
    conditions[Model.primaryKeyAttribute] = { [Op.ne]: currentId };
  }

  const total = await Model.count({ where: conditions });
  return total > 0;
};

module.exports = { isDuplicate };