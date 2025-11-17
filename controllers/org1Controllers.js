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
<<<<<<< HEAD
 * 获取指定动物的链上轨迹记录
 * GET /org1/assets/animals/:animalId/tracks
 */
const getAnimalTracks = async (req, res) => {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { animalId } = req.params;
    const { startDate, endDate } = req.query;

    // 连接到区块链
    const { contract, gateway: gw } = await connectToNetwork(
      user.userId,
      user.institution
    );
    gateway = gw;

    // 查询链上数据
    const result = await contract.evaluateTransaction(
      "GetAnimalTrackByDateRange",
      animalId,
      startDate || "2020-01-01",
      endDate || new Date().toISOString().split("T")[0]
    );

    const tracks = JSON.parse(result.toString());

    res.json({
      message: "获取成功",
      data: tracks,
    });
  } catch (error) {
    console.error("获取动物轨迹失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
};

/**
 * 获取指定植物的链上记录
 * GET /org1/assets/plants/:plantId/history
 */
const getPlantHistory = async (req, res) => {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { plantId } = req.params;
    const { startDate, endDate } = req.query;

    const { contract, gateway: gw } = await connectToNetwork(
      user.userId,
      user.institution
    );
    gateway = gw;

    const result = await contract.evaluateTransaction(
      "GetPlantHistory",
      plantId,
      startDate || "2020-01-01",
      endDate || new Date().toISOString().split("T")[0]
    );

    const history = JSON.parse(result.toString());

    res.json({
      message: "获取成功",
      data: history,
    });
  } catch (error) {
    console.error("获取植物历史失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
};

/**
 * 获取指定湖泊的最新链上数据
 * GET /org1/assets/lakes/:lakeId/latest
 */
const getLatestLakeData = async (req, res) => {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);

    if (user.institution !== "org1") {
      return res.status(403).json({ message: "仅数据提供方(Org1)可访问" });
    }

    const { lakeId } = req.params;

    const { contract, gateway: gw } = await connectToNetwork(
      user.userId,
      user.institution
    );
    gateway = gw;

    const result = await contract.evaluateTransaction(
      "GetLatestLakeData",
      lakeId
    );
    const lakeData = JSON.parse(result.toString());

    res.json({
      message: "获取成功",
      data: lakeData,
    });
  } catch (error) {
    console.error("获取湖泊数据失败:", error);
    res.status(500).json({ message: error.message || "服务器错误" });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
};

/**
=======
>>>>>>> 30013c376d2c8bce50544bdc70cab2e5549cc3d0
 * 创建动物轨迹（直接上链）
 * POST /org1/chain/animal-track
 */
const createAnimalTrack = async (req, res) => {
  try {
    console.log("开始创建动物轨迹...");

    const { userId, institution } = req.body;

    // 检查用户是否来自 Org1
    if (institution !== "org1") {
      console.log("用户的机构不是 Org1:", institution);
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
      console.log("缺少必填字段：", { animalId, latitude, longitude });
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：animalId, latitude, longitude",
      });
    }

    const [owner] = await Pool.query("SELECT id FROM users WHERE userId = ?", [
      userId,
    ]);
    const ownerID = owner[0].id;
    console.log("查询到的 ownerID:", ownerID);
    // 检查动物是否存在于元数据表
    console.log("检查动物是否存在于元数据表...");
    const [animals] = await Pool.query(
      "SELECT * FROM Animal WHERE animalID = ? AND ownerID = ?",
      [animalId, ownerID]
    );
    console.log("查询结果:", animals);

    if (animals.length === 0) {
      console.log("动物不存在:", animalId);
      return res
        .status(404)
        .json({ success: false, message: "动物不存在，请先创建动物元数据" });
    }

    // 使用 chainController 上链
    const timestamp = eventTime || new Date().toISOString();
    console.log("准备上链的数据:", {
      animalId,
      timestamp,
      latitude,
      longitude,
    });

    const chainAsset = await chainController.uploadAnimalTrackToChain(
      animalId,
      timestamp,
      latitude,
      longitude,
      userId,
      institution
    );
    console.log("上链成功:", chainAsset);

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
    console.log("开始创建湖泊数据...");

    const { userId, institution } = req.body;

    // 检查用户是否来自 Org1
    if (institution !== "org1") {
      console.log("用户的机构不是 Org1:", institution);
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
      latitude,
      longitude,
      eventTime,
    } = req.body;

    // 数据验证
    if (!lakeId || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：lakeId, latitude, longitude",
      });
    }

    // 查询 ownerID（和动物轨迹保持一致）
    const [owner] = await Pool.query("SELECT id FROM users WHERE userId = ?", [
      userId,
    ]);
    if (!owner || owner.length === 0) {
      return res.status(404).json({ success: false, message: "用户不存在" });
    }
    const ownerID = owner[0].id;

    // 检查湖泊是否存在于元数据表
    const [lakes] = await Pool.query(
      "SELECT * FROM Lake WHERE lakeID = ? AND ownerID = ?",
      [lakeId, ownerID]
    );

    if (lakes.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "湖泊不存在，请先创建湖泊元数据" });
    }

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
      userId,
      institution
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
    console.log("开始创建植物数据...");

    const { userId, institution } = req.body;

    // 检查用户是否来自 Org1
    if (institution !== "org1") {
      console.log("用户的机构不是 Org1:", institution);
      return res
        .status(403)
        .json({ success: false, message: "仅数据提供方(Org1)可访问" });
    }

    const {
      plantId,
      species,
      growthStatus,
      latitude,
      longitude,
      growthStage,
      environmentConditions,
      eventTime,
    } = req.body;

    // 数据验证
    if (!plantId || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：plantId, latitude, longitude",
      });
    }

    // 查询 ownerID（和动物轨迹保持一致）
    const [owner] = await Pool.query("SELECT id FROM users WHERE userId = ?", [
      userId,
    ]);
    if (!owner || owner.length === 0) {
      return res.status(404).json({ success: false, message: "用户不存在" });
    }
    const ownerID = owner[0].id;

    // 检查植物是否存在于元数据表
    const [plants] = await Pool.query(
      "SELECT * FROM Plant WHERE plantID = ? AND ownerID = ?",
      [plantId, ownerID]
    );

    if (plants.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "植物不存在，请先创建植物元数据" });
    }

    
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
      userId,
      institution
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

    // 检查是否已存在
    const [existing] = await Pool.query(
      "SELECT * FROM Animal WHERE animalID = ?",
      [animalID]
    );

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ success: false, message: "该动物ID已存在" });
    }

    // 从 global_ids 表获取全局自增 ID
    await Pool.query("INSERT INTO global_ids () VALUES ()");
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
      "SELECT lakeID, lakeName FROM Lake WHERE lakeID = ? AND ownerID = ?",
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
      "SELECT plantID, plantName, species FROM Plant WHERE plantID = ? AND ownerID = ?",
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
      "SELECT airID as stationID, airName as stationName FROM Air WHERE airID = ? AND ownerID = ?",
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

    const { lakeID, lakeName } = req.body;

    if (!lakeID || !lakeName) {
      return res
        .status(400)
        .json({ success: false, message: "缺少必填字段：lakeID, lakeName" });
    }

    const [existing] = await Pool.query("SELECT * FROM Lake WHERE lakeID = ?", [
      lakeID,
    ]);

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ success: false, message: "该湖泊ID已存在" });
    }

    // 从 global_ids 表获取全局自增 ID
    await Pool.query("INSERT INTO global_ids () VALUES ()");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Lake (id, lakeID, lakeName, ownerID, status) VALUES (?, ?, ?, ?, 'active')",
      [globalId, lakeID, lakeName, user.id]
    );

    res.status(201).json({
      success: true,
      message: "湖泊元数据创建成功",
      data: { lakeID, lakeName },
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

    const { plantID, plantName, species } = req.body;

    if (!plantID || !plantName || !species) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：plantID, plantName, species",
      });
    }

    const [existing] = await Pool.query(
      "SELECT * FROM Plant WHERE plantID = ?",
      [plantID]
    );

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ success: false, message: "该植物ID已存在" });
    }

    // 从 global_ids 表获取全局自增 ID
    await Pool.query("INSERT INTO global_ids () VALUES ()");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Plant (id, plantID, plantName, ownerID, status, species) VALUES (?, ?, ?, ?, 'active', ?)",
      [globalId, plantID, plantName, user.id, species]
    );

    res.status(201).json({
      success: true,
      message: "植物元数据创建成功",
      data: { plantID, plantName, species },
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

    const { stationID, stationName } = req.body;

<<<<<<< HEAD
    if (!airID || !airName) {
      return res
        .status(400)
        .json({ success: false, message: "缺少必填字段：airID, airName" });
    }

    const [existing] = await Pool.query("SELECT * FROM Air WHERE airID = ?", [
      airID,
    ]);
=======
    if (!stationID || !stationName) {
      return res.status(400).json({ success: false, message: "缺少必填字段：stationID, stationName" });
    }

    const [existing] = await Pool.query(
      "SELECT * FROM Air WHERE airID = ?",
      [stationID]
    );
>>>>>>> 30013c376d2c8bce50544bdc70cab2e5549cc3d0

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ success: false, message: "该监测站ID已存在" });
    }

    // 从 global_ids 表获取全局自增 ID
    await Pool.query("INSERT INTO global_ids () VALUES ()");
    const [idResult] = await Pool.query("SELECT LAST_INSERT_ID() as globalId");
    const globalId = idResult[0].globalId;

    await Pool.query(
      "INSERT INTO Air (id, airID, airName, ownerID, status) VALUES (?, ?, ?, ?, 'active')",
      [globalId, stationID, stationName, user.id]
    );

    res.status(201).json({
      success: true,
      message: "空气监测站元数据创建成功",
      data: { stationID, stationName },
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
      latitude,
      longitude,
      pm25,
      pm10,
      co2,
      temperature,
      humidity,
      eventTime,
    } = req.body;

    if (!airId || !latitude || !longitude || !pm25 || !pm10) {
      return res.status(400).json({
        success: false,
        message: "缺少必填字段：airId, latitude, longitude, pm25, pm10",
      });
    }

    // 检查空气站是否存在于元数据表
    const [airStations] = await Pool.query(
      "SELECT * FROM Air WHERE airID = ? AND ownerID = ?",
      [airId, user.id]
    );

    if (airStations.length === 0) {
      return res.status(404).json({
        success: false,
        message: "监测站不存在，请先创建监测站元数据",
      });
    }

    // 使用 chainController 上链
    const timestamp = eventTime || new Date().toISOString();
    const chainAsset = await chainController.uploadAirQualityToChain(
      airId,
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
<<<<<<< HEAD

  // 链上数据查询
  getAnimalTracks,
  getPlantHistory,
  getLatestLakeData,

=======
  
>>>>>>> 30013c376d2c8bce50544bdc70cab2e5549cc3d0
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
