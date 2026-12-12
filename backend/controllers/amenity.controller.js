const amenityModel = require('../models/amenity.model');
const asyncHandler = require('../middlewares/asyncHandler');

const getAmenities = asyncHandler(async (req, res) => {
  const amenities = await amenityModel.getActiveAmenities();
  res.status(200).json({
    success: true,
    data: {
      amenities
    }
  });
});

module.exports = {
  getAmenities
};
