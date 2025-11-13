const express = require("express");
const router = express.Router();
const org1Controller = require("../controllers/org1Controllers");
const jwtController = require("../Utils/jwtController");

// JWT 验证中间件
const verifyToken = jwtController.verifyTokenMiddleware;

// ============== 查询路由 ==============
// 获取资产统计信息
router.get("/assets/summary", verifyToken, org1Controller.getAssetsSummary);

// 获取所有资产（合并）
router.get("/assets/all", verifyToken, org1Controller.getAllAssets);

// 获取动物轨迹数据
router.get("/assets/animal-tracks", verifyToken, org1Controller.getAnimalTracks);

// 获取湖泊数据
router.get("/assets/lakes", verifyToken, org1Controller.getLakeAssets);

// 获取空气质量数据
router.get("/assets/air-quality", verifyToken, org1Controller.getAirQualityAssets);

// 获取植物数据
router.get("/assets/plants", verifyToken, org1Controller.getPlantAssets);

// ============== 创建路由 ==============
// 创建新资产（数据提供方上传）
router.post("/assets/animal-tracks", verifyToken, org1Controller.createAnimalTrack);
router.post("/assets/lakes", verifyToken, org1Controller.createLakeAsset);
router.post("/assets/air-quality", verifyToken, org1Controller.createAirQualityAsset);
router.post("/assets/plants", verifyToken, org1Controller.createPlantAsset);

// ============== 更新路由 ==============
// 更新资产（仅待审核状态可修改）
router.put("/assets/animal-tracks/:assetId", verifyToken, org1Controller.updateAnimalTrack);
router.put("/assets/lakes/:assetId", verifyToken, org1Controller.updateLakeAsset);
router.put("/assets/air-quality/:assetId", verifyToken, org1Controller.updateAirQualityAsset);
router.put("/assets/plants/:assetId", verifyToken, org1Controller.updatePlantAsset);

module.exports = router;
