const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth');
const {
  validate,
  updateProfileValidation,
  updatePasswordValidation
} = require('../middlewares/validate');

router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, validate(updateProfileValidation), userController.updateProfile);
router.put('/password', protect, validate(updatePasswordValidation), userController.updatePassword);
router.put('/avatar', protect, userController.updateAvatar);
router.post('/become-host', protect, userController.becomeHost);
router.delete('/account', protect, userController.deleteAccount);
router.get('/:id', userController.getUserPublicProfile);

module.exports = router;
