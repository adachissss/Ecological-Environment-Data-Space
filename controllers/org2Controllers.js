const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");
const chainController = require("./chainController");
const PDFDocument = require("pdfkit");
const crypto = require("crypto");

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
        idField = 'stationID';
        nameField = 'stationName';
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
        idField = 'stationID';
        nameField = 'stationName';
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
        idField = 'stationID';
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

/**
 * 导出单条记录
 * POST /org2/export/single-record
 */
const exportSingleRecord = async (req, res) => {
  try {
    const { assetType, businessId, recordIndex, recordData } = req.body;
    const userId = req.user.userId;

    if (!assetType || !businessId || !recordIndex || !recordData) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameters",
      });
    }

    if (req.user.institution !== "org2") {
      return res.status(403).json({
        success: false,
        message: "Only Org2 users can export data",
      });
    }

    let metadataTable, nameField, idField, additionalFields = {};
    switch (assetType.toLowerCase()) {
      case "animal":
        metadataTable = "Animal";
        nameField = "animalName";
        idField = "animalID";
        additionalFields = { species: "Species" };
        break;
      case "lake":
        metadataTable = "Lake";
        nameField = "lakeName";
        idField = "lakeID";
        additionalFields = { location: "Location" };
        break;
      case "plant":
        metadataTable = "Plant";
        nameField = "plantName";
        idField = "plantID";
        additionalFields = { species: "Species" };
        break;
      case "air":
        metadataTable = "Air";
        nameField = "stationName";
        idField = "stationID";
        additionalFields = { location: "Location" };
        break;
      default:
        return res.status(400).json({
          success: false,
          message: "Unsupported asset type",
        });
    }

    const [metadata] = await Pool.query(
      `SELECT *, id as globalId FROM ${metadataTable} WHERE ${idField} = ?`,
      [businessId]
    );

    if (!metadata || metadata.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    const metaInfo = metadata[0];

    const exportId = `${businessId}-${Date.now()}`;
    const exportTime = new Date()
      .toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
      .replace(/\//g, "/");

    // 构建完整的导出对象
    const exportObject = {
      exportInfo: {
        exportId,
        globalId: metaInfo.globalId,
        businessId,
        assetType,
        name: metaInfo[nameField],
        recordIndex,
        exportTime,
        dataHash: "", // 稍后填充
      },
      data: recordData,
    };

    // 计算整个导出对象的哈希（不包含dataHash字段本身）
    const tempExportObj = {
      exportInfo: {
        exportId,
        globalId: metaInfo.globalId,
        businessId,
        assetType,
        name: metaInfo[nameField],
        recordIndex,
        exportTime,
      },
      data: recordData,
    };
    const dataString = JSON.stringify(tempExportObj, null, 2);
    const dataHash = crypto.createHash("sha256").update(dataString).digest("hex");
    
    // 更新哈希值
    exportObject.exportInfo.dataHash = `0x${dataHash}`;

    // 更新哈希值
    exportObject.exportInfo.dataHash = `0x${dataHash}`;

    if (req.query.type === "certificate") {
      generateSingleRecordCertificate(res, {
        globalId: metaInfo.globalId,
        businessId,
        name: metaInfo[nameField],
        metaInfo,
        additionalFields,
        recordIndex,
        totalRecords: 1,
        exportTime,
        dataHash,
      });
    } else {
      const jsonFileName = `${businessId}-record-${recordIndex}.json`;
      res.setHeader("Content-Type", "application/json");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${jsonFileName}"`
      );
      res.json(exportObject);
    }
  } catch (error) {
    console.error("Export single record error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Failed to export single record",
        error: error.message,
      });
    }
  }
};

// Helper function: Generate PDF certificate for single record
function generateSingleRecordCertificate(res, certInfo) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=certificate-${certInfo.businessId}-record-${certInfo.recordIndex}.pdf`);
  doc.pipe(res);

  doc.lineWidth(3).rect(30, 30, 535, 782).stroke('#2c5aa0');
  doc.lineWidth(1).rect(35, 35, 525, 772).stroke('#5a8fd6');
  doc.moveTo(50, 120).lineTo(545, 120).lineWidth(2).strokeColor('#2c5aa0').stroke();

  doc.fontSize(28).font("Helvetica-Bold").fillColor('#1a3d7a');
  doc.text("CERTIFICATE OF DATA EXPORT", 50, 60, { align: "center", width: 495 });
  doc.fontSize(11).font("Helvetica").fillColor('#555');
  doc.text("Ecological Environment Blockchain Data Platform", 50, 95, { align: "center", width: 495 });
  doc.fontSize(10).fillColor('#666');
  doc.text("This is to certify that the following record has been exported from the blockchain:", 60, 150, { width: 475, align: 'center' });

  let yPos = 190;
  const leftCol = 80, rightCol = 280;
  doc.fontSize(11).font("Helvetica-Bold").fillColor('#2c5aa0');
  doc.text("Business ID:", leftCol, yPos);
  doc.font("Helvetica").fillColor('#333').text(certInfo.businessId, leftCol + 100, yPos);
  doc.font("Helvetica-Bold").fillColor('#2c5aa0').text("Export Time:", rightCol, yPos);
  doc.font("Helvetica").fillColor('#333').text(certInfo.exportTime, rightCol + 100, yPos);
  yPos += 25;
  doc.font("Helvetica-Bold").fillColor('#2c5aa0').text("Asset Name:", leftCol, yPos);
  doc.font("Helvetica").fillColor('#333').text(certInfo.name || "N/A", leftCol + 100, yPos, { width: 150 });
  yPos += 25;

  if (certInfo.additionalFields) {
    for (const [key, label] of Object.entries(certInfo.additionalFields)) {
      if (certInfo.metaInfo[key]) {
        doc.font("Helvetica-Bold").fillColor('#2c5aa0').text(`${label}:`, leftCol, yPos);
        doc.font("Helvetica").fillColor('#333').text(certInfo.metaInfo[key], leftCol + 100, yPos);
        yPos += 25;
      }
    }
  }

  yPos += 40;
  doc.moveTo(60, yPos).lineTo(535, yPos).lineWidth(1).strokeColor('#ccc').stroke();
  yPos += 30;

  doc.roundedRect(60, yPos, 475, 90, 5).fillAndStroke('#f0f4f8', '#2c5aa0');
  yPos += 15;
  doc.fontSize(12).font("Helvetica-Bold").fillColor('#1a3d7a');
  doc.text("DATA INTEGRITY HASH (SHA-256)", 70, yPos, { width: 455, align: 'center' });
  yPos += 25;
  doc.fontSize(9).font("Courier").fillColor('#d32f2f');
  doc.text(`0x${certInfo.dataHash}`, 70, yPos, { width: 455, align: 'center', lineGap: 2 });
  yPos += 85;

  doc.fontSize(10).font("Helvetica-Bold").fillColor('#333').text("IMPORTANT NOTICE", 60, yPos);
  yPos += 20;
  doc.fontSize(9).font("Helvetica").fillColor('#555');
  doc.text(`• This certificate validates the integrity of "${certInfo.businessId}-record-${certInfo.recordIndex}.json".`, 70, yPos, { width: 465 });
  yPos += 15;
  doc.text(`• Any modification to the data file will result in a different hash value.`, 70, yPos, { width: 465 });
  yPos += 15;
  doc.text(`• To verify: recalculate the SHA-256 hash of the JSON file and compare with the hash above.`, 70, yPos, { width: 465 });

  yPos = 720;
  doc.moveTo(350, yPos).lineTo(500, yPos).lineWidth(1).strokeColor('#333').stroke();
  doc.fontSize(9).font("Helvetica-Oblique").fillColor('#666');
  doc.text("Authorized Digital Signature", 350, yPos + 5, { width: 150, align: 'center' });
  doc.fontSize(8).font("Helvetica").fillColor('#999');
  doc.text(`Record Certificate | Generated: ${certInfo.exportTime}`, 50, 770, { width: 495, align: 'center' });

  doc.end();
}

module.exports = {
  getAllAssets,
  getAssetDetail,
  applyPermission,
  getChainData,
  getMyPermissions,
  exportSingleRecord
};
