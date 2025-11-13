const express = require("express");
const router = express.Router();
const chainController = require("../controllers/chainController");
const jwtController = require("../Utils/jwtController");

// JWT中间件
const verifyToken = jwtController.verifyTokenMiddleware;

// 上链接口
router.post("/animal-track", verifyToken, chainController.uploadAnimalTrackToChain);
router.post("/lake", verifyToken, chainController.uploadLakeToChain);
router.post("/air-quality", verifyToken, chainController.uploadAirQualityToChain);
router.post("/plant", verifyToken, chainController.uploadPlantToChain);

module.exports = router;
