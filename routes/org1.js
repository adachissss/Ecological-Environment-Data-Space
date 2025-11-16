const express = require("express");
const router = express.Router();
const org1Controller = require("../controllers/org1Controllers");
const jwtController = require("../Utils/jwtController");

// JWT 验证中间件
const verifyToken = jwtController.verifyTokenMiddleware;

// ============== 统计路由 ==============
router.get("/assets/summary", verifyToken, org1Controller.getAssetsSummary);

// ============== 元数据查询路由 ==============
router.get("/assets/animal-tracks", verifyToken, org1Controller.getAnimals);
router.get("/assets/lakes", verifyToken, org1Controller.getLakes);
router.get("/assets/plants", verifyToken, org1Controller.getPlants);
router.get("/assets/air-quality", verifyToken, org1Controller.getAirStations);

// 兼容旧的端点名称
router.get("/assets/animals", verifyToken, org1Controller.getAnimals);

// ============== 链上数据查询路由 ==============
router.get("/assets/animals/:animalId/tracks", verifyToken, org1Controller.getAnimalTracks);
router.get("/assets/plants/:plantId/history", verifyToken, org1Controller.getPlantHistory);
router.get("/assets/lakes/:lakeId/latest", verifyToken, org1Controller.getLatestLakeData);

// ============== 创建元数据路由 ==============
router.post("/metadata/animal", verifyToken, org1Controller.createAnimalMetadata);
router.get("/metadata/animal/:animalID", verifyToken, org1Controller.getAnimalMetadata);
router.post("/metadata/lake", verifyToken, org1Controller.createLakeMetadata);
router.get("/metadata/lake/:lakeID", verifyToken, org1Controller.getLakeMetadata);
router.post("/metadata/plant", verifyToken, org1Controller.createPlantMetadata);
router.get("/metadata/plant/:plantID", verifyToken, org1Controller.getPlantMetadata);
router.post("/metadata/air", verifyToken, org1Controller.createAirMetadata);
router.get("/metadata/air/:stationID", verifyToken, org1Controller.getAirMetadata);

// ============== 直接上链路由 ==============
router.post("/chain/animal-track", verifyToken, org1Controller.createAnimalTrack);
router.post("/chain/lake", verifyToken, org1Controller.createLakeData);
router.post("/chain/plant", verifyToken, org1Controller.createPlantData);
router.post("/chain/air-quality", verifyToken, org1Controller.createAirQualityData);

module.exports = router;
