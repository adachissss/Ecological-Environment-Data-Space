const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");

/**
 * 获取所有资产统计信息
 * GET /org1/assets/summary
 */
const getAssetsSummary = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    // 验证是否为 Org1 成员
    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    // 获取统计数据 - 直接查询各表（只查询当前用户的数据）
    const [animalStats] = await Pool.query(`
      SELECT 
        'animal_track' as asset_type,
        COUNT(*) as total_count,
        COUNT(DISTINCT animal_id) as unique_entities,
        MAX(timestamp) as latest_timestamp,
        SUM(CASE WHEN audit_status = 0 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN audit_status = 1 THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN audit_status = 2 THEN 1 ELSE 0 END) as rejected_count
      FROM animal_assets
      WHERE owner = ?
    `, [user.callerId]);

    const [lakeStats] = await Pool.query(`
      SELECT 
        'lake' as asset_type,
        COUNT(*) as total_count,
        COUNT(DISTINCT lake_id) as unique_entities,
        MAX(timestamp) as latest_timestamp,
        SUM(CASE WHEN audit_status = 0 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN audit_status = 1 THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN audit_status = 2 THEN 1 ELSE 0 END) as rejected_count
      FROM lake_assets
      WHERE owner = ?
    `, [user.callerId]);

    const [airStats] = await Pool.query(`
      SELECT 
        'air_quality' as asset_type,
        COUNT(*) as total_count,
        COUNT(DISTINCT station_id) as unique_entities,
        MAX(timestamp) as latest_timestamp,
        SUM(CASE WHEN audit_status = 0 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN audit_status = 1 THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN audit_status = 2 THEN 1 ELSE 0 END) as rejected_count
      FROM air_quality_assets
      WHERE owner = ?
    `, [user.callerId]);

    const [plantStats] = await Pool.query(`
      SELECT 
        'plant' as asset_type,
        COUNT(*) as total_count,
        COUNT(DISTINCT plant_id) as unique_entities,
        MAX(timestamp) as latest_timestamp,
        SUM(CASE WHEN audit_status = 0 THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN audit_status = 1 THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN audit_status = 2 THEN 1 ELSE 0 END) as rejected_count
      FROM plant_assets
      WHERE owner = ?
    `, [user.callerId]);

    const summary = [
      ...animalStats,
      ...lakeStats,
      ...airStats,
      ...plantStats
    ];

    // 获取最近7天的数据趋势
    const [trends] = await Pool.query(`
      SELECT 
        DATE(created_at) as date,
        'animal_track' as type,
        COUNT(*) as count
      FROM animal_assets
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      UNION ALL
      SELECT 
        DATE(created_at) as date,
        'lake' as type,
        COUNT(*) as count
      FROM lake_assets
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      UNION ALL
      SELECT 
        DATE(created_at) as date,
        'air_quality' as type,
        COUNT(*) as count
      FROM air_quality_assets
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      UNION ALL
      SELECT 
        DATE(created_at) as date,
        'plant' as type,
        COUNT(*) as count
      FROM plant_assets
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    res.json({
      message: "获取成功",
      data: {
        summary,
        trends,
        userId: user.userId,
      },
    });
  } catch (error) {
    console.error("获取资产统计失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取所有动物轨迹数据
 * GET /org1/assets/animal-tracks
 */
const getAnimalTracks = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10, animalId, status, auditStatus } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT *, 'animal_track' as asset_type FROM animal_assets WHERE owner = ?";
    const params = [user.callerId];

    if (animalId) {
      query += " AND animal_id = ?";
      params.push(animalId);
    }

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }

    if (auditStatus !== undefined) {
      query += " AND audit_status = ?";
      params.push(parseInt(auditStatus));
    }

    query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [tracks] = await Pool.query(query, params);

    // 获取总数
    let countQuery = "SELECT COUNT(*) as total FROM animal_assets WHERE owner = ?";
    const countParams = [user.callerId];
    if (animalId) {
      countQuery += " AND animal_id = ?";
      countParams.push(animalId);
    }
    if (status) {
      countQuery += " AND status = ?";
      countParams.push(status);
    }
    if (auditStatus !== undefined) {
      countQuery += " AND audit_status = ?";
      countParams.push(parseInt(auditStatus));
    }

    const [countResult] = await Pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      message: "获取成功",
      data: tracks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取动物轨迹失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取所有湖泊数据
 * GET /org1/assets/lakes
 */
const getLakeAssets = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10, lakeId, waterQuality, auditStatus } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT *, 'lake' as asset_type FROM lake_assets WHERE owner = ?";
    const params = [user.callerId];

    if (lakeId) {
      query += " AND lake_id = ?";
      params.push(lakeId);
    }

    if (waterQuality) {
      query += " AND water_quality = ?";
      params.push(waterQuality);
    }

    if (auditStatus !== undefined) {
      query += " AND audit_status = ?";
      params.push(parseInt(auditStatus));
    }

    query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [lakes] = await Pool.query(query, params);

    // 获取总数
    let countQuery = "SELECT COUNT(*) as total FROM lake_assets WHERE owner = ?";
    const countParams = [user.callerId];
    if (lakeId) {
      countQuery += " AND lake_id = ?";
      countParams.push(lakeId);
    }
    if (waterQuality) {
      countQuery += " AND water_quality = ?";
      countParams.push(waterQuality);
    }
    if (auditStatus !== undefined) {
      countQuery += " AND audit_status = ?";
      countParams.push(parseInt(auditStatus));
    }

    const [countResult] = await Pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      message: "获取成功",
      data: lakes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取湖泊数据失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取所有空气质量数据
 * GET /org1/assets/air-quality
 */
const getAirQualityAssets = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10, stationId, status, auditStatus } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT *, 'air_quality' as asset_type FROM air_quality_assets WHERE owner = ?";
    const params = [user.callerId];

    if (stationId) {
      query += " AND station_id = ?";
      params.push(stationId);
    }

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }

    if (auditStatus !== undefined) {
      query += " AND audit_status = ?";
      params.push(parseInt(auditStatus));
    }

    query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [airQuality] = await Pool.query(query, params);

    // 获取总数
    let countQuery = "SELECT COUNT(*) as total FROM air_quality_assets WHERE owner = ?";
    const countParams = [user.callerId];
    if (stationId) {
      countQuery += " AND station_id = ?";
      countParams.push(stationId);
    }
    if (status) {
      countQuery += " AND status = ?";
      countParams.push(status);
    }
    if (auditStatus !== undefined) {
      countQuery += " AND audit_status = ?";
      countParams.push(parseInt(auditStatus));
    }

    const [countResult] = await Pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      message: "获取成功",
      data: airQuality,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取空气质量数据失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取所有植物数据
 * GET /org1/assets/plants
 */
const getPlantAssets = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10, plantId, growthStatus, auditStatus } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT *, 'plant' as asset_type FROM plant_assets WHERE owner = ?";
    const params = [user.callerId];

    if (plantId) {
      query += " AND plant_id = ?";
      params.push(plantId);
    }

    if (growthStatus) {
      query += " AND growth_status = ?";
      params.push(growthStatus);
    }

    if (auditStatus !== undefined) {
      query += " AND audit_status = ?";
      params.push(parseInt(auditStatus));
    }

    query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [plants] = await Pool.query(query, params);

    // 获取总数
    let countQuery = "SELECT COUNT(*) as total FROM plant_assets WHERE owner = ?";
    const countParams = [user.callerId];
    if (plantId) {
      countQuery += " AND plant_id = ?";
      countParams.push(plantId);
    }
    if (growthStatus) {
      countQuery += " AND growth_status = ?";
      countParams.push(growthStatus);
    }
    if (auditStatus !== undefined) {
      countQuery += " AND audit_status = ?";
      countParams.push(parseInt(auditStatus));
    }

    const [countResult] = await Pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      message: "获取成功",
      data: plants,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取植物数据失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取所有资产（合并查询）
 * GET /org1/assets/all
 */
const getAllAssets = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { limit = 1000 } = req.query;

    // 查询所有类型的资产并合并
    const [animalTracks] = await Pool.query(
      "SELECT *, 'animal_track' as asset_type FROM animal_assets WHERE owner = ? ORDER BY created_at DESC LIMIT ?",
      [user.callerId, parseInt(limit)]
    );

    const [lakes] = await Pool.query(
      "SELECT *, 'lake' as asset_type FROM lake_assets WHERE owner = ? ORDER BY created_at DESC LIMIT ?",
      [user.callerId, parseInt(limit)]
    );

    const [airQuality] = await Pool.query(
      "SELECT *, 'air_quality' as asset_type FROM air_quality_assets WHERE owner = ? ORDER BY created_at DESC LIMIT ?",
      [user.callerId, parseInt(limit)]
    );

    const [plants] = await Pool.query(
      "SELECT *, 'plant' as asset_type FROM plant_assets WHERE owner = ? ORDER BY created_at DESC LIMIT ?",
      [user.callerId, parseInt(limit)]
    );

    // 合并所有资产并按创建时间排序
    const allAssets = [...animalTracks, ...lakes, ...airQuality, ...plants].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    res.json({
      message: "获取成功",
      data: allAssets,
    });
  } catch (error) {
    console.error("获取所有资产失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

// ============== 创建资产相关 ==============

/**
 * 创建动物轨迹资产
 * POST /org1/assets/animal-tracks
 */
const createAnimalTrack = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { businessId, animalId, latitude, longitude, altitude, status, temperature, timestamp, notes } = req.body;

    // 数据验证
    if (!businessId || !animalId || !latitude || !longitude || !timestamp) {
      return res.status(400).json({ message: "缺少必填字段：businessId, animalId, latitude, longitude, timestamp" });
    }

    // 生成资产ID
    const timestampMs = Date.now();
    const assetId = `ANIMAL-${businessId}-${timestampMs}`;

    // 插入数据库
    await Pool.query(
      `INSERT INTO animal_assets 
       (asset_id, business_id, animal_id, owner, owner_name, latitude, longitude, altitude, status, temperature, timestamp, notes, audit_status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW())`,
      [assetId, businessId, animalId, user.callerId, user.userId, latitude, longitude, altitude || 0, status || '正常', temperature || 0, timestamp, notes || '']
    );

    res.status(201).json({
      success: true,
      message: "动物轨迹创建成功，等待审核",
      data: { assetId, animalId, auditStatus: 0 }
    });
  } catch (error) {
    console.error("创建动物轨迹失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建湖泊资产
 * POST /org1/assets/lakes
 */
const createLakeAsset = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { businessId, lakeId, name, waterQuality, temperature, ph, dissolvedOxygen, timestamp, notes } = req.body;

    // 数据验证
    if (!businessId || !lakeId || !name || !waterQuality || !timestamp) {
      return res.status(400).json({ message: "缺少必填字段" });
    }

    // 生成资产ID
    const timestampMs = Date.now();
    const assetId = `LAKE-${businessId}-${timestampMs}`;

    // 插入数据库
    await Pool.query(
      `INSERT INTO lake_assets 
       (asset_id, business_id, lake_id, name, water_quality, temperature, ph, dissolved_oxygen, timestamp, notes, owner, owner_name, audit_status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW())`,
      [assetId, businessId, lakeId, name, waterQuality, temperature || 0, ph || 0, dissolvedOxygen || 0, timestamp, notes || '', user.callerId, user.userId]
    );

    res.status(201).json({
      success: true,
      message: "湖泊数据创建成功，等待审核",
      data: { assetId, lakeId, name, auditStatus: 0 }
    });
  } catch (error) {
    console.error("创建湖泊数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建空气质量资产
 * POST /org1/assets/air-quality
 */
const createAirQualityAsset = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { businessId, stationId, pm25, pm10, so2, no2, co, o3, status, timestamp, notes } = req.body;

    // 数据验证
    if (!businessId || !stationId || pm25 === undefined || pm10 === undefined || !timestamp) {
      return res.status(400).json({ message: "缺少必填字段" });
    }

    // 生成资产ID
    const timestampMs = Date.now();
    const assetId = `AIR-${businessId}-${timestampMs}`;

    // 插入数据库
    await Pool.query(
      `INSERT INTO air_quality_assets 
       (asset_id, business_id, station_id, owner, owner_name, pm25, pm10, so2, no2, co, o3, status, timestamp, notes, audit_status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW())`,
      [assetId, businessId, stationId, user.callerId, user.userId, pm25, pm10, so2 || 0, no2 || 0, co || 0, o3 || 0, status || '正常', timestamp, notes || '']
    );

    res.status(201).json({
      success: true,
      message: "空气质量数据创建成功，等待审核",
      data: { assetId, stationId, status, auditStatus: 0 }
    });
  } catch (error) {
    console.error("创建空气质量数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建植物资产
 * POST /org1/assets/plants
 */
const createPlantAsset = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { businessId, plantId, species, growthStatus, growthStage, height, leafCount, timestamp, notes } = req.body;

    // 数据验证
    if (!businessId || !plantId || !species || !growthStatus || !timestamp) {
      return res.status(400).json({ message: "缺少必填字段" });
    }

    // 生成资产ID
    const timestampMs = Date.now();
    const assetId = `PLANT-${businessId}-${timestampMs}`;

    // 插入数据库
    await Pool.query(
      `INSERT INTO plant_assets 
       (asset_id, business_id, plant_id, species, growth_status, growth_stage, height, leaf_count, timestamp, notes, owner, owner_name, audit_status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW())`,
      [assetId, businessId, plantId, species, growthStatus, growthStage || '', height || 0, leafCount || 0, timestamp, notes || '', user.callerId, user.userId]
    );

    res.status(201).json({
      success: true,
      message: "植物数据创建成功，等待审核",
      data: { assetId, plantId, species, auditStatus: 0 }
    });
  } catch (error) {
    console.error("创建植物数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

// ============== 更新资产相关 ==============

/**
 * 更新动物轨迹资产（仅待审核状态可修改）
 * PUT /org1/assets/animal-tracks/:assetId
 */
const updateAnimalTrack = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { assetId } = req.params;
    const { animalId, latitude, longitude, altitude, status, temperature, timestamp, notes } = req.body;

    // 检查资产是否存在且为待审核状态
    const [rows] = await Pool.query(
      "SELECT * FROM animal_assets WHERE asset_id = ? AND owner = ? AND audit_status = 0",
      [assetId, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "资产不存在或已审核，无法修改" });
    }

    // 更新数据
    await Pool.query(
      "UPDATE animal_assets SET animal_id = ?, latitude = ?, longitude = ?, altitude = ?, status = ?, temperature = ?, timestamp = ?, notes = ? WHERE asset_id = ?",
      [animalId, latitude, longitude, altitude || 0, status || '正常', temperature || 0, timestamp, notes || '', assetId]
    );

    res.json({ success: true, message: "动物轨迹更新成功", data: { assetId } });
  } catch (error) {
    console.error("更新动物轨迹失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 更新湖泊资产
 * PUT /org1/assets/lakes/:assetId
 */
const updateLakeAsset = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { assetId } = req.params;
    const { lakeId, name, waterQuality, temperature, ph, dissolvedOxygen, timestamp, notes } = req.body;

    const [rows] = await Pool.query(
      "SELECT * FROM lake_assets WHERE asset_id = ? AND owner = ? AND audit_status = 0",
      [assetId, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "资产不存在或已审核，无法修改" });
    }

    await Pool.query(
      `UPDATE lake_assets SET lake_id = ?, name = ?, water_quality = ?, temperature = ?, ph = ?, 
       dissolved_oxygen = ?, timestamp = ?, notes = ? WHERE asset_id = ?`,
      [lakeId, name, waterQuality, temperature || 0, ph || 0, dissolvedOxygen || 0, timestamp, notes || '', assetId]
    );

    res.json({ success: true, message: "湖泊数据更新成功", data: { assetId } });
  } catch (error) {
    console.error("更新湖泊数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 更新空气质量资产
 * PUT /org1/assets/air-quality/:assetId
 */
const updateAirQualityAsset = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { assetId } = req.params;
    const { stationId, pm25, pm10, so2, no2, co, o3, status, timestamp, notes } = req.body;

    const [rows] = await Pool.query(
      "SELECT * FROM air_quality_assets WHERE asset_id = ? AND owner = ? AND audit_status = 0",
      [assetId, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "资产不存在或已审核，无法修改" });
    }

    await Pool.query(
      `UPDATE air_quality_assets SET station_id = ?, pm25 = ?, pm10 = ?, so2 = ?, no2 = ?, 
       co = ?, o3 = ?, status = ?, timestamp = ?, notes = ? WHERE asset_id = ?`,
      [stationId, pm25, pm10, so2 || 0, no2 || 0, co || 0, o3 || 0, status || '正常', timestamp, notes || '', assetId]
    );

    res.json({ success: true, message: "空气质量数据更新成功", data: { assetId } });
  } catch (error) {
    console.error("更新空气质量数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 更新植物资产
 * PUT /org1/assets/plants/:assetId
 */
const updatePlantAsset = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { assetId } = req.params;
    const { plantId, species, growthStatus, growthStage, height, leafCount, timestamp, notes } = req.body;

    const [rows] = await Pool.query(
      "SELECT * FROM plant_assets WHERE asset_id = ? AND owner = ? AND audit_status = 0",
      [assetId, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "资产不存在或已审核，无法修改" });
    }

    await Pool.query(
      `UPDATE plant_assets SET plant_id = ?, species = ?, growth_status = ?, growth_stage = ?, 
       height = ?, leaf_count = ?, timestamp = ?, notes = ? WHERE asset_id = ?`,
      [plantId, species, growthStatus, growthStage || '', height || 0, leafCount || 0, timestamp, notes || '', assetId]
    );

    res.json({ success: true, message: "植物数据更新成功", data: { assetId } });
  } catch (error) {
    console.error("更新植物数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

module.exports = {
  // 查询
  getAssetsSummary,
  getAnimalTracks,
  getLakeAssets,
  getAirQualityAssets,
  getPlantAssets,
  getAllAssets,
  // 创建
  createAnimalTrack,
  createLakeAsset,
  createAirQualityAsset,
  createPlantAsset,
  // 更新
  updateAnimalTrack,
  updateLakeAsset,
  updateAirQualityAsset,
  updatePlantAsset,
};
