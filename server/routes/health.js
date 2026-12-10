const express = require('express');
const mongoose = require('mongoose');
const { isUsingMemoryDb } = require('../config/db');

const router = express.Router();

router.get('/', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.json({
    success: true,
    status: 'ok',
    service: 'RentIndore API',
    timestamp: new Date().toISOString(),
    database: {
      state: states[dbState] || 'unknown',
      inMemoryFallback: isUsingMemoryDb(),
    },
  });
});

module.exports = router;
