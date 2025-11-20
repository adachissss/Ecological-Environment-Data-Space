const express = require("express");
const router = express.Router();
const org3Controller = require("../controllers/org3Controllers");
const jwtController = require("../Utils/jwtController");
const verifyToken = jwtController.verifyTokenMiddleware;

router.get("/getAllAnimalRecords",verifyToken,org3Controller.getAllAnimalRecords);
router.get("/getAllLakeRecords",verifyToken,org3Controller.getAllLakeRecords);
router.get("/getAllPlantRecords",verifyToken,org3Controller.getAllPlantRecords);
router.get("/getAllRecords",verifyToken,org3Controller.getAllRecords);
router.get("/getAllWarningRecords",verifyToken,org3Controller.getAllWarningRecords);
router.post("/getHistryAnimalTrack",verifyToken,org3Controller.getHistryAnimalTrack);
router.post("/getHistryPlant",verifyToken,org3Controller.getHistryPlant);
router.post("/getHistryLake",verifyToken,org3Controller.getHistryLake);
router.post("/getHistryAir",verifyToken,org3Controller.getHistryAir);
router.get("/getPermissions",verifyToken,org3Controller.getPermissions);
router.post("/allowPermission",verifyToken,org3Controller.allowPermission);
router.post("/updatepermissionStatus",verifyToken,org3Controller.updatepermissionStatus);
module.exports = router;

