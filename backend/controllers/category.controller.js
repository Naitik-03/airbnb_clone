const categoryModel = require('../models/category.model');
const asyncHandler = require('../middlewares/asyncHandler');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryModel.getActiveCategories();
  res.status(200).json({
    success: true,
    data: {
      categories
    }
  });
});

module.exports = {
  getCategories
};
