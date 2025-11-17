const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");
const chainController = require("./chainController");

/**
 * 获取所有资产元数据列表（分页）
 * GET /org2/assets?type=animal&page=1&limit=10
 */
const getAllAssets = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据使用方(Org2)可访问" });
    }

    const { type, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let tableName, idField, nameField;
    
    switch(type) {
      case 'animal':
        tableName = 'Animal';
        idField = 'animalID';
        nameField = 'animalName';
        break;
      case 'lake':
        tableName = 'Lake';
        idField = 'lakeID';
        nameField = 'lakeName';
        break;
      case 'plant':
        tableName = 'Plant';
        idField = 'plantID';
        nameField = 'plantName';
        break;
      case 'air':
        tableName = 'Air';
        idField = 'airID';
        nameField = 'airName';
        break;
      default:
        return res.status(400).json({ success: false, message: "无效的资产类型" });
    }

    // 查询资产及权限状态
    const speciesField = (type === 'animal' || type === 'plant') ? 't.species,' : '';
    const query = `
      SELECT 
        t.id as globalId,
        t.${idField} as businessId,
        t.${nameField} as name,
        ${speciesField}
        t.status,
        p.permissionStatus
      FROM ${tableName} t
      LEFT JOIN permission p ON t.id = p.objID AND p.permissionId = ?
      WHERE t.status = 'active'
      ORDER BY t.id DESC
      LIMIT ? OFFSET ?
    `;

    const [assets] = await Pool.query(query, [user.id, parseInt(limit), parseInt(offset)]);

    // 获取总数
    const [countResult] = await Pool.query(
      `SELECT COUNT(*) as total FROM ${tableName} WHERE status = 'active'`
    );

    res.status(200).json({
      success: true,
      data: {
        assets,
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error("获取资产列表失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取单个资产详情
 * GET /org2/assets/:type/:globalId
 */
const getAssetDetail = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据使用方(Org2)可访问" });
    }

    const { type, globalId } = req.params;

    let tableName, idField, nameField, additionalFields;
    
    switch(type) {
      case 'animal':
        tableName = 'Animal';
        idField = 'animalID';
        nameField = 'animalName';
        additionalFields = 't.species';
        break;
      case 'lake':
        tableName = 'Lake';
        idField = 'lakeID';
        nameField = 'lakeName';
        additionalFields = '';
        break;
      case 'plant':
        tableName = 'Plant';
        idField = 'plantID';
        nameField = 'plantName';
        additionalFields = 't.species';
        break;
      case 'air':
        tableName = 'Air';
        idField = 'airID';
        nameField = 'airName';
        additionalFields = '';
        break;
      default:
        return res.status(400).json({ success: false, message: "无效的资产类型" });
    }

    const query = `
      SELECT 
        t.id as globalId,
        t.${idField} as businessId,
        t.${nameField} as name,
        ${additionalFields ? additionalFields + ',' : ''}
        t.status,
        p.permissionStatus,
        p.id as permissionId
      FROM ${tableName} t
      LEFT JOIN permission p ON t.id = p.objID AND p.permissionId = ?
      WHERE t.id = ?
    `;

    const [assets] = await Pool.query(query, [user.id, globalId]);

    if (assets.length === 0) {
      return res.status(404).json({ success: false, message: "资产不存在" });
    }

    res.status(200).json({
      success: true,
      data: assets[0]
    });

  } catch (error) {
    console.error("获取资产详情失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 申请访问权限
 * POST /org2/permission/apply
 */
const applyPermission = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据使用方(Org2)可访问" });
    }

    const { globalId } = req.body;

    if (!globalId) {
      return res.status(400).json({ success: false, message: "缺少必填字段：globalId" });
    }

    // 检查是否已经申请过
    const [existing] = await Pool.query(
      "SELECT * FROM permission WHERE objID = ? AND permissionId = ?",
      [globalId, user.id]
    );

    if (existing.length > 0) {
      return res.status(409).json({ 
        success: false, 
        message: "已申请过该资产的访问权限",
        data: { permissionStatus: existing[0].permissionStatus }
      });
    }

    // 插入权限申请记录，状态为0（未审核）
    await Pool.query(
      "INSERT INTO permission (objID, permissionId, permissionStatus) VALUES (?, ?, 0)",
      [globalId, user.id]
    );

    res.status(201).json({
      success: true,
      message: "权限申请已提交，等待审核"
    });

  } catch (error) {
    console.error("申请权限失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取链上数据（需要权限）
 * GET /org2/chain-data/:type/:businessId
 */
const getChainData = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据使用方(Org2)可访问" });
    }

    const { type, businessId } = req.params;

    // 先获取 globalId
    let tableName, idField;
    switch(type) {
      case 'animal':
        tableName = 'Animal';
        idField = 'animalID';
        break;
      case 'lake':
        tableName = 'Lake';
        idField = 'lakeID';
        break;
      case 'plant':
        tableName = 'Plant';
        idField = 'plantID';
        break;
      case 'air':
        tableName = 'Air';
        idField = 'airID';
        break;
      default:
        return res.status(400).json({ success: false, message: "无效的资产类型" });
    }

    const [asset] = await Pool.query(
      `SELECT id as globalId FROM ${tableName} WHERE ${idField} = ?`,
      [businessId]
    );

    if (asset.length === 0) {
      return res.status(404).json({ success: false, message: "资产不存在" });
    }

    const globalId = asset[0].globalId;

    // 检查权限
    const [permission] = await Pool.query(
      "SELECT permissionStatus FROM permission WHERE objID = ? AND permissionId = ?",
      [globalId, user.id]
    );

    if (permission.length === 0) {
      return res.status(403).json({ success: false, message: "未申请访问权限" });
    }

    if (permission[0].permissionStatus !== 1) {
      const statusMsg = permission[0].permissionStatus === 0 ? "权限审核中" : "权限已被驳回";
      return res.status(403).json({ success: false, message: statusMsg });
    }

    // 有权限，从链上获取数据
    let chainData;
    switch(type) {
      case 'animal':
        chainData = await chainController.getHistryAnimalTrack(
          businessId,
          "2020-01-01T00:00:00Z",
          new Date().toISOString(),
          user.userId,
          user.institution
        );
        break;
      case 'plant':
        chainData = await chainController.getHistryPlant(
          businessId,
          "2020-01-01T00:00:00Z",
          new Date().toISOString(),
          user.userId,
          user.institution
        );
        break;
      case 'lake':
        chainData = await chainController.getHistryLake(
          businessId,
          "2020-01-01T00:00:00Z",
          new Date().toISOString(),
          user.userId,
          user.institution
        );
        break;
      case 'air':

      chainData = await chainController.getHistryAirQuality(
          businessId,
          "2020-01-01T00:00:00Z",
          new Date().toISOString(),
          user.userId,
          user.institution
        );
        break;
    }

    res.status(200).json({
      success: true,
      data: chainData
    });

  } catch (error) {
    console.error("获取链上数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取我的权限申请列表
 * GET /org2/permissions
 */
const getMyPermissions = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据使用方(Org2)可访问" });
    }

    const query = `
      SELECT 
        p.id,
        p.objID as globalId,
        p.permissionStatus,
        COALESCE(a.animalID, l.lakeID, pl.plantID, air.stationID) as businessId,
        COALESCE(a.animalName, l.lakeName, pl.plantName, air.stationName) as name,
        CASE
          WHEN a.id IS NOT NULL THEN 'animal'
          WHEN l.id IS NOT NULL THEN 'lake'
          WHEN pl.id IS NOT NULL THEN 'plant'
          WHEN air.id IS NOT NULL THEN 'air'
        END as assetType
      FROM permission p
      LEFT JOIN Animal a ON p.objID = a.id
      LEFT JOIN Lake l ON p.objID = l.id
      LEFT JOIN Plant pl ON p.objID = pl.id
      LEFT JOIN Air air ON p.objID = air.id
      WHERE p.permissionId = ?
      ORDER BY p.id DESC
    `;

    const [permissions] = await Pool.query(query, [user.id]);

    res.status(200).json({
      success: true,
      data: permissions
    });

  } catch (error) {
    console.error("获取权限列表失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

module.exports = {
  getAllAssets,
  getAssetDetail,
  applyPermission,
  getChainData,
  getMyPermissions
};
