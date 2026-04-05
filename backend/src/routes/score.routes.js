const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score.controller');

// POST /api/nilai
router.post('/', scoreController.createScore);

module.exports = router;
