const express = require("express");
const router = express.Router();
const org2Controller = require("../controllers/org2Controllers");
const jwtController = require("../Utils/jwtController");
const verifyToken = jwtController.verifyTokenMiddleware;

router.get("/assets", verifyToken, org2Controller.getAllAssets);
router.get("/assets/:type/:globalId", verifyToken, org2Controller.getAssetDetail);
router.post("/permission/apply", verifyToken, org2Controller.applyPermission);
router.get("/permissions", verifyToken, org2Controller.getMyPermissions);
router.get("/chain-data/:type/:businessId", verifyToken, org2Controller.getChainData);

// Export route
router.post("/export/single-record", verifyToken, org2Controller.exportSingleRecord);

module.exports = router;
