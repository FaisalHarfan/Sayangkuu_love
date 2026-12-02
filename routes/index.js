const express = require('express');
const router = express.Router();
const apiRouter = require('./api');

// Mount semua API route di prefix /api
router.use('/api', apiRouter);

module.exports = router;
