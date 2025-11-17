const express = require("express");
const router = express.Router();
const org1Controller = require("../controllers/org1Controllers");
const jwtController = require("../Utils/jwtController");

const verifyToken = jwtController.verifyTokenMiddleware;

router.get("/assets/summary", verifyToken, org1Controller.getAssetsSummary);

router.get("/assets/animal-tracks", verifyToken, org1Controller.getAnimals);
router.get("/assets/lakes", verifyToken, org1Controller.getLakes);
router.get("/assets/plants", verifyToken, org1Controller.getPlants);
router.get("/assets/air-quality", verifyToken, org1Controller.getAirStations);
router.get("/assets/animals", verifyToken, org1Controller.getAnimals);
router.post("/metadata/animal", verifyToken, org1Controller.createAnimalMetadata);
router.get("/metadata/animal/:animalID", verifyToken, org1Controller.getAnimalMetadata);
router.post("/metadata/lake", verifyToken, org1Controller.createLakeMetadata);
router.get("/metadata/lake/:lakeID", verifyToken, org1Controller.getLakeMetadata);
router.post("/metadata/plant", verifyToken, org1Controller.createPlantMetadata);
router.get("/metadata/plant/:plantID", verifyToken, org1Controller.getPlantMetadata);
router.post("/metadata/air", verifyToken, org1Controller.createAirMetadata);
router.get("/metadata/air/:stationID", verifyToken, org1Controller.getAirMetadata);
<<<<<<< HEAD

// ============== 直接上链路由 ==============
router.post("/chain/animal-track", org1Controller.createAnimalTrack);
router.post("/chain/lake", org1Controller.createLakeData);
router.post("/chain/plant", org1Controller.createPlantData);
router.post("/chain/air-quality", org1Controller.createAirQualityData);
=======
router.post("/chain/animal-track", verifyToken, org1Controller.createAnimalTrack);
router.post("/chain/lake", verifyToken, org1Controller.createLakeData);
router.post("/chain/plant", verifyToken, org1Controller.createPlantData);
router.post("/chain/air-quality", verifyToken, org1Controller.createAirQualityData);
>>>>>>> 30013c376d2c8bce50544bdc70cab2e5549cc3d0

module.exports = router;
