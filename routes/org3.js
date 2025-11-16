const express = require("express");
const router = express.Router();
const org3Controller = require("../controllers/org3Controllers");
const jwtController = require("../Utils/jwtController");

router.get("/getAllAnimalRecords",org3Controller.getAllAnimalRecords);
router.get("/getAllLakeRecords",org3Controller.getAllLakeRecords);
router.get("/getAllPlantRecords",org3Controller.getAllPlantRecords);
router.get("/getAllRecords",org3Controller.getAllRecords);
router.get("/getAllWarningRecords",org3Controller.getAllWarningRecords);
<<<<<<< HEAD
router.get("/getHistryAnimalTrack",org3Controller.getHistryAnimalTrack);
router.get("/getHistryPlant",org3Controller.getHistryPlant);
router.get("/getHistryLake",org3Controller.getHistryLake);
module.exports = router;
=======

module.exports = router;
>>>>>>> 66c5edf40f61533f5df6fd02770027de9aa4fccd
