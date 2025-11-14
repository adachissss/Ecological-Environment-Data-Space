const express = require("express");
const router = express.Router();
const chainController = require("../controllers/chainController");
const jwtController = require("../Utils/jwtController");

// JWT中间件
const verifyToken = jwtController.verifyTokenMiddleware;

// 上链接口
router.post("/animal-track",chainController.uploadAnimalTrackToChain);
router.post("/lake", chainController.uploadLakeToChain);
router.post("/air-quality", chainController.uploadAirQualityToChain);
router.post("/plant", chainController.uploadPlantToChain);

module.exports = router;
