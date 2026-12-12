const express = require('express');
const router = express.Router();
const homeController = require('../controllers/home.controller');

router.get('/featured', homeController.getFeaturedProperties);
router.get('/category/:slug', homeController.getByCategory);
router.get('/recent', homeController.getRecent);

module.exports = router;
