const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search.controller');

router.get('/', searchController.search);
router.get('/map', searchController.searchMap);
router.get('/filters', searchController.getFilters);

module.exports = router;
