const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");
const chainController = require("./chainController");

/**
 * 获取元数据统计信息
 * GET /org1/assets/summary
 */
const getAssetsSummary = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const [animals] = await Pool.query(
      "SELECT COUNT(*) as count FROM Animal WHERE ownerID = ?",
      [user.id]
    );

    const [lakes] = await Pool.query(
      "SELECT COUNT(*) as count FROM Lake WHERE ownerID = ?",
      [user.id]
    );

    const [plants] = await Pool.query(
      "SELECT COUNT(*) as count FROM Plant WHERE ownerID = ?",
      [user.id]
    );

    const [airStations] = await Pool.query(
      "SELECT COUNT(*) as count FROM Air WHERE ownerID = ?",
      [user.id]
    );

    // 返回前端期望的格式
    const summary = [
      {
        asset_type: "animal_track",
        total_count: animals[0].count,
        unique_entities: animals[0].count,
        pending_count: 0,
        approved_count: animals[0].count,
        rejected_count: 0,
      },
      {
        asset_type: "lake",
        total_count: lakes[0].count,
        unique_entities: lakes[0].count,
        pending_count: 0,
        approved_count: lakes[0].count,
        rejected_count: 0,
      },
      {
        asset_type: "plant",
        total_count: plants[0].count,
        unique_entities: plants[0].count,
        pending_count: 0,
        approved_count: plants[0].count,
        rejected_count: 0,
      },
      {
        asset_type: "air_quality",
        total_count: airStations[0].count,
        unique_entities: airStations[0].count,
        pending_count: 0,
        approved_count: airStations[0].count,
        rejected_count: 0,
      },
    ];

    res.json({
      message: "获取成功",
      data: {
        summary: summary,
        trends: [],
        userId: user.userId,
      },
    });
  } catch (error) {
    console.error("获取统计信息失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取动物元数据列表
 * GET /org1/assets/animal-tracks
 */
const getAnimals = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const [animals] = await Pool.query(
      "SELECT *, 'animal_track' as asset_type FROM Animal WHERE ownerID = ? ORDER BY id DESC LIMIT ? OFFSET ?",
      [user.id, parseInt(limit), parseInt(offset)]
    );

    const [countResult] = await Pool.query(
      "SELECT COUNT(*) as total FROM Animal WHERE ownerID = ?",
      [user.id]
    );
    const total = countResult[0].total;

    res.json({
      message: "获取成功",
      data: animals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取动物列表失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取湖泊元数据列表
 * GET /org1/assets/lakes
 */
const getLakes = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const [lakes] = await Pool.query(
      "SELECT *, 'lake' as asset_type FROM Lake WHERE ownerID = ? ORDER BY id DESC LIMIT ? OFFSET ?",
      [user.id, parseInt(limit), parseInt(offset)]
    );

    const [countResult] = await Pool.query(
      "SELECT COUNT(*) as total FROM Lake WHERE ownerID = ?",
      [user.id]
    );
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
    console.error("获取湖泊列表失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 获取植物元数据列表
 * GET /org1/assets/plants
 */
const getPlants = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const [plants] = await Pool.query(
      "SELECT *, 'plant' as asset_type FROM Plant WHERE ownerID = ? ORDER BY id DESC LIMIT ? OFFSET ?",
      [user.id, parseInt(limit), parseInt(offset)]
    );

    const [countResult] = await Pool.query(
      "SELECT COUNT(*) as total FROM Plant WHERE ownerID = ?",
      [user.id]
    );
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
    console.error("获取植物列表失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 创建动物轨迹（直接上链）
 * POST /org1/chain/animal-track
 */
const createAnimalTrack = async (req, res) => {
  try {
    console.log("1");
    const user = jwtUtil.parseUserFromToken(req);

    // 检查用户是否来自 Org1
    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { animalId, latitude, longitude, eventTime } = req.body;
    console.log("请求体中的数据:", {
      animalId,
      latitude,
      longitude,
      eventTime,
    });

    // 数据验证
    if (!animalId || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：animalId, latitude, longitude",
      });
    }

    // 检查动物是否存在于元数据表
    const [animals] = await Pool.query(
      "SELECT * FROM Animal WHERE animalID = ? AND ownerID = ?",
      [animalId, user.id]
    );

    if (animals.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "动物不存在，请先创建动物元数据" });
    }

    // 使用 chainController 上链
    const timestamp = eventTime || new Date().toISOString();

    const chainAsset = await chainController.uploadAnimalTrackToChain(
      animalId,
      timestamp,
      latitude,
      longitude,
      user.userId,
      user.institution
    );

    // 返回成功响应
    res.status(201).json({
      success: true,
      message: "动物轨迹上链成功",
      data: chainAsset,
    });
  } catch (error) {
    // 错误处理
    console.error("创建动物轨迹失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建湖泊数据（直接上链）
 * POST /org1/chain/lake
 */
const createLakeData = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    // 检查用户是否来自 Org1
    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const {
      lakeId,
      name,
      waterQuality,
      temperature,
      depth,
      pollutantLevel,
      waterLevel,
      eventTime,
    } = req.body;

    // 数据验证
    if (!lakeId) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：lakeId",
      });
    }

    // 检查湖泊是否存在于元数据表，并获取经纬度
    const [lakes] = await Pool.query(
      "SELECT * FROM Lake WHERE lakeID = ? AND ownerID = ?",
      [lakeId, user.id]
    );

    if (lakes.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "湖泊不存在，请先创建湖泊元数据" });
    }

    // 从元数据获取经纬度
    const { latitude, longitude } = lakes[0];

    // 使用 chainController 上链
    const timestamp = eventTime || new Date().toISOString();
    const chainAsset = await chainController.uploadLakeToChain(
      lakeId,
      name || "",
      timestamp,
      waterQuality || "",
      temperature,
      depth,
      pollutantLevel || "低",
      waterLevel,
      latitude,
      longitude,
      user.userId,
      user.institution
    );

    res.status(201).json({
      success: true,
      message: "湖泊数据上链成功",
      data: chainAsset,
    });
  } catch (error) {
    console.error("创建湖泊数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建植物数据（直接上链）
 * POST /org1/chain/plant
 */
const createPlantData = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    // 检查用户是否来自 Org1
    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const {
      plantId,
      species,
      growthStatus,
      growthStage,
      environmentConditions,
      eventTime,
    } = req.body;

    // 数据验证
    if (!plantId) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：plantId",
      });
    }

    // 检查植物是否存在于元数据表，并获取经纬度
    const [plants] = await Pool.query(
      "SELECT * FROM Plant WHERE plantID = ? AND ownerID = ?",
      [plantId, user.id]
    );

    if (plants.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "植物不存在，请先创建植物元数据" });
    }

    // 从元数据获取经纬度
    const { latitude, longitude } = plants[0];

    const timestamp = eventTime || new Date().toISOString();
    const chainAsset = await chainController.uploadPlantToChain(
      plantId,
      timestamp,
      species || "",
      growthStatus || "",
      latitude,
      longitude,
      growthStage || "",
      environmentConditions || {},
      user.userId,
      user.institution
    );

    res.status(201).json({
      success: true,
      message: "植物数据上链成功",
      data: chainAsset,
    });
  } catch (error) {
    console.error("创建植物数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建动物元数据
 * POST /org1/metadata/animal
 */
const createAnimalMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { animalID, animalName, species } = req.body;

    if (!animalID || !animalName || !species) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：animalID, animalName, species",
      });
    }

    // 检查animalID是否已存在
    const [existing] = await Pool.query(
      "SELECT * FROM Animal WHERE animalID = ?",
      [animalID]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "该动物ID已存在，请使用不同的ID",
      });
    }

    // 从 global_ids 表获取全局自增 ID，并记录资产类型
    await Pool.query("INSERT INTO global_ids (assetType) VALUES ('Animal')");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Animal (id, animalID, animalName, ownerID, status, species) VALUES (?, ?, ?, ?, 'active', ?)",
      [globalId, animalID, animalName, user.id, species]
    );

    res.status(201).json({
      success: true,
      message: "动物元数据创建成功",
      data: { animalID, animalName, species },
    });
  } catch (error) {
    console.error("创建动物元数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取单个动物元数据
 * GET /org1/metadata/animal/:animalID
 */
const getAnimalMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { animalID } = req.params;

    const [animals] = await Pool.query(
      "SELECT animalID, animalName, species FROM Animal WHERE animalID = ? AND ownerID = ?",
      [animalID, user.id]
    );

    if (animals.length === 0) {
      return res.status(404).json({ success: false, message: "动物不存在" });
    }

    res.status(200).json({
      success: true,
      data: animals[0],
    });

  } catch (error) {
    console.error("获取动物元数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取单个湖泊元数据
 * GET /org1/metadata/lake/:lakeID
 */
const getLakeMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { lakeID } = req.params;

    const [lakes] = await Pool.query(
      "SELECT lakeID, lakeName, latitude, longitude FROM Lake WHERE lakeID = ? AND ownerID = ?",
      [lakeID, user.id]
    );

    if (lakes.length === 0) {
      return res.status(404).json({ success: false, message: "湖泊不存在" });
    }

    res.status(200).json({
      success: true,
      data: lakes[0],
    });

  } catch (error) {
    console.error("获取湖泊元数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取单个植物元数据
 * GET /org1/metadata/plant/:plantID
 */
const getPlantMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { plantID } = req.params;

    const [plants] = await Pool.query(
      "SELECT plantID, plantName, species, latitude, longitude FROM Plant WHERE plantID = ? AND ownerID = ?",
      [plantID, user.id]
    );

    if (plants.length === 0) {
      return res.status(404).json({ success: false, message: "植物不存在" });
    }

    res.status(200).json({
      success: true,
      data: plants[0],
    });

  } catch (error) {
    console.error("获取植物元数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取单个空气质量监测站元数据
 * GET /org1/metadata/air/:stationID
 */
const getAirMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { stationID } = req.params;

    const [stations] = await Pool.query(
      "SELECT stationID, stationName, latitude, longitude FROM Air WHERE stationID = ? AND ownerID = ?",
      [stationID, user.id]
    );

    if (stations.length === 0) {
      return res.status(404).json({ success: false, message: "监测站不存在" });
    }

    res.status(200).json({
      success: true,
      data: stations[0],
    });

  } catch (error) {
    console.error("获取监测站元数据失败:", error);
    res.status(500).json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建湖泊元数据
 * POST /org1/metadata/lake
 */
const createLakeMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { lakeID, lakeName, latitude, longitude } = req.body;

    if (!lakeID || !lakeName || !latitude || !longitude) {
      return res
        .status(400)
        .json({ success: false, message: "缺少必填字段：lakeID, lakeName, latitude, longitude" });
    }

    // 检查lakeID是否已存在
    const [existing] = await Pool.query(
      "SELECT * FROM Lake WHERE lakeID = ?",
      [lakeID]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "该湖泊ID已存在，请使用不同的ID",
      });
    }

    // 从 global_ids 表获取全局自增 ID，并记录资产类型
    await Pool.query("INSERT INTO global_ids (assetType) VALUES ('Lake')");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Lake (id, lakeID, lakeName, latitude, longitude, ownerID, status) VALUES (?, ?, ?, ?, ?, ?, 'active')",
      [globalId, lakeID, lakeName, parseFloat(latitude), parseFloat(longitude), user.id]
    );

    res.status(201).json({
      success: true,
      message: "湖泊元数据创建成功",
      data: { lakeID, lakeName, latitude, longitude },
    });
  } catch (error) {
    console.error("创建湖泊元数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建植物元数据
 * POST /org1/metadata/plant
 */
const createPlantMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { plantID, plantName, species, latitude, longitude } = req.body;

    if (!plantID || !plantName || !species || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：plantID, plantName, species, latitude, longitude",
      });
    }

    // 检查plantID是否已存在
    const [existing] = await Pool.query(
      "SELECT * FROM Plant WHERE plantID = ?",
      [plantID]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "该植物ID已存在，请使用不同的ID",
      });
    }

    // 从 global_ids 表获取全局自增 ID，并记录资产类型
    await Pool.query("INSERT INTO global_ids (assetType) VALUES ('Plant')");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Plant (id, plantID, plantName, species, latitude, longitude, ownerID, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'active')",
      [globalId, plantID, plantName, species, parseFloat(latitude), parseFloat(longitude), user.id]
    );

    res.status(201).json({
      success: true,
      message: "植物元数据创建成功",
      data: { plantID, plantName, species, latitude, longitude },
    });
  } catch (error) {
    console.error("创建植物元数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 获取空气质量元数据列表
 * GET /org1/assets/air-quality
 */
const getAirStations = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const [airStations] = await Pool.query(
      "SELECT *, 'air_quality' as asset_type FROM Air WHERE ownerID = ? ORDER BY id DESC LIMIT ? OFFSET ?",
      [user.id, parseInt(limit), parseInt(offset)]
    );

    const [countResult] = await Pool.query(
      "SELECT COUNT(*) as total FROM Air WHERE ownerID = ?",
      [user.id]
    );
    const total = countResult[0].total;

    res.json({
      message: "获取成功",
      data: airStations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取空气站列表失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  }
};

/**
 * 创建空气质量站元数据
 * POST /org1/metadata/air
 */
const createAirMetadata = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const { stationID, stationName, latitude, longitude } = req.body;

    if (!stationID || !stationName || !latitude || !longitude) {
      return res.status(400).json({ success: false, message: "缺少必填字段：stationID, stationName, latitude, longitude" });
    }

    // 检查stationID是否已存在
    const [existing] = await Pool.query(
      "SELECT * FROM Air WHERE stationID = ?",
      [stationID]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "该空气站点ID已存在，请使用不同的ID",
      });
    }

    // 从 global_ids 表获取全局自增 ID，并记录资产类型
    await Pool.query("INSERT INTO global_ids (assetType) VALUES ('Air')");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Air (id, stationID, stationName, latitude, longitude, ownerID, status) VALUES (?, ?, ?, ?, ?, ?, 'active')",
      [globalId, stationID, stationName, parseFloat(latitude), parseFloat(longitude), user.id]
    );

    res.status(201).json({
      success: true,
      message: "空气监测站元数据创建成功",
      data: { stationID, stationName, latitude, longitude },
    });
  } catch (error) {
    console.error("创建空气监测站元数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

/**
 * 创建空气质量数据（直接上链）
 * POST /org1/chain/air-quality
 */
const createAirQualityData = async (req, res) => {
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const {
      airId,
      stationId,
      pm25,
      pm10,
      co2,
      temperature,
      humidity,
      eventTime,
    } = req.body;

    const stationID = airId || stationId;

    if (!stationID || !pm25 || !pm10) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：stationId, pm25, pm10",
      });
    }

    // 检查空气站是否存在于元数据表，并获取经纬度
    const [airStations] = await Pool.query(
      "SELECT * FROM Air WHERE stationID = ? AND ownerID = ?",
      [stationID, user.id]
    );

    if (airStations.length === 0) {
      return res.status(404).json({
        success: false,
        message: "监测站不存在，请先创建监测站元数据",
      });
    }

    // 从元数据获取经纬度
    const { latitude, longitude } = airStations[0];

    // 使用 chainController 上链
    const timestamp = eventTime || new Date().toISOString();
    const chainAsset = await chainController.uploadAirQualityToChain(
      stationID,
      timestamp,
      latitude,
      longitude,
      pm25,
      pm10,
      co2,
      temperature,
      humidity,
      user.userId,
      user.institution
    );

    res.status(201).json({
      success: true,
      message: "空气质量数据上链成功",
      data: chainAsset,
    });
  } catch (error) {
    console.error("创建空气质量数据失败:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "服务器错误" });
  }
};

module.exports = {
  // 统计
  getAssetsSummary,

  // 元数据查询
  getAnimals,
  getLakes,
  getPlants,
  getAirStations,

  // 创建元数据
  createAnimalMetadata,
  getAnimalMetadata,
  createLakeMetadata,
  getLakeMetadata,
  createPlantMetadata,
  getPlantMetadata,
  createAirMetadata,
  getAirMetadata,
  
  // 直接上链
  createAnimalTrack,
  createLakeData,
  createPlantData,
  createAirQualityData,
};
