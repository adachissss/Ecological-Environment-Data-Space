const express = require('express');
const router = express.Router();
const { analyzeChainData, chatWithAI } = require('../controllers/aiController');
const jwtUtil = require('../Utils/jwtController');

// AI 分析链上数据
router.post('/analyze-chain-data', jwtUtil.verifyTokenMiddleware, analyzeChainData);

// AI 对话
router.post('/chat', jwtUtil.verifyTokenMiddleware, chatWithAI);

module.exports = router;
