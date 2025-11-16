const express = require("express");
const router = express.Router();
const org2Controller = require("../controllers/org2Controllers");
const jwtController = require("../Utils/jwtController");

// JWT中间件
const verifyToken = jwtController.verifyTokenMiddleware;

// 查询链上所有数据
router.get("/chain-data", verifyToken, org2Controller.getChainData);

// 根据资产ID查询
router.get("/chain-data/:assetId", verifyToken, org2Controller.getAssetById);

// 查询动物轨迹历史
router.get("/animal-tracks/:animalId", verifyToken, org2Controller.getAnimalTrackHistory);

// 查询最新动物位置
router.get("/animal-tracks/:animalId/latest", verifyToken, org2Controller.getLatestAnimalTrack);

module.exports = router;
