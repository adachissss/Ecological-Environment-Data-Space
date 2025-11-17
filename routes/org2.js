const express = require("express");
const router = express.Router();
const org2Controller = require("../controllers/org2Controllers");
const jwtController = require("../Utils/jwtController");

// JWT中间件
const verifyToken = jwtController.verifyTokenMiddleware;

// ============== 资产元数据查询 ==============
// 获取资产列表（分页）
router.get("/assets", verifyToken, org2Controller.getAllAssets);

// 获取单个资产详情
router.get("/assets/:type/:globalId", verifyToken, org2Controller.getAssetDetail);

// ============== 权限管理 ==============
// 申请访问权限
router.post("/permission/apply", verifyToken, org2Controller.applyPermission);

// 获取我的权限申请列表
router.get("/permissions", verifyToken, org2Controller.getMyPermissions);

// ============== 链上数据查询（需要权限）==============
// 获取链上数据
router.get("/chain-data/:type/:businessId", verifyToken, org2Controller.getChainData);

module.exports = router;
