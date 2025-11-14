const { connectToNetwork } = require("../gateway");
const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");

/**
 * 通用调用链码函数
 */
async function invokeChaincode(userId, institution, funcName, args) {
  const { contract, gateway } = await connectToNetwork(userId, institution);
  try {
    const result = await contract.submitTransaction(funcName, ...args);
    return { data: JSON.parse(result.toString()), gateway };
  } catch (error) {
    await gateway.disconnect();
    throw error;
  }
}

/**
 * 上传动物轨迹到区块链
 */
async function uploadAnimalTrackToChain(req, res) {
  const { animalID, eventTime, latitude, longitude } = req.body;

  if (!animalID || !eventTime || !latitude || !longitude) {
    return res.status(400).json({ error: "animalID, eventTime, latitude, longitude 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user"; // 从 JWT 获取
    const institution = req.user?.institution || "Org1";

    const result = await invokeChaincode(userId, institution, "CreateAnimalTrackAsset", [
      animalID,
      eventTime,
      latitude.toString(),
      longitude.toString(),
    ]);

    res.json({
      message: "动物轨迹上链成功",
      data: result.data,
    });
  } catch (error) {
    console.error("上传动物轨迹失败:", error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * 上传湖泊数据到区块链
 */
async function uploadLakeToChain(req, res) {
  const {
    lakeID, name, eventTime, waterQuality, temperature, depth,
    pollutantLevel, waterLevel, latitude, longitude
  } = req.body;

  if (!lakeID || !eventTime || !latitude || !longitude) {
    return res.status(400).json({ error: "lakeID, eventTime, latitude, longitude 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";

    const result = await invokeChaincode(userId, institution, "CreateLakeAsset", [
      lakeID, name || "", eventTime,
      waterQuality?.toString() || "0",
      temperature?.toString() || "0",
      depth?.toString() || "0",
      pollutantLevel?.toString() || "0",
      waterLevel?.toString() || "0",
      latitude.toString(),
      longitude.toString(),
    ]);

    res.json({
      message: "湖泊数据上链成功",
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

/**
 * 上传空气质量数据到区块链
 */
async function uploadAirQualityToChain(req, res) {
  const { stationID, eventTime, latitude, longitude, pm25, pm10, co2, temperature, humidity } = req.body;

  if (!stationID || !eventTime || !latitude || !longitude) {
    return res.status(400).json({ error: "stationID, eventTime, latitude, longitude 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";

    const result = await invokeChaincode(userId, institution, "CreateAirQualityAsset", [
      stationID, eventTime,
      latitude.toString(), longitude.toString(),
      pm25?.toString() || "0",
      pm10?.toString() || "0",
      co2?.toString() || "0",
      temperature?.toString() || "0",
      humidity?.toString() || "0",
    ]);

    res.json({
      message: "空气质量数据上链成功",
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

/**
 * 上传植物数据到区块链
 */
async function uploadPlantToChain(req, res) {
  const {
    plantID, eventTime, species, growthStatus, latitude, longitude,
    growthStage, environmentConditions
  } = req.body;

  if (!plantID || !eventTime || !latitude || !longitude) {
    return res.status(400).json({ error: "plantID, eventTime, latitude, longitude 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";

    const result = await invokeChaincode(userId, institution, "CreatePlantAsset", [
      plantID, eventTime, species || "", growthStatus || "",
      latitude.toString(), longitude.toString(),
      growthStage || "", JSON.stringify(environmentConditions || {})
    ]);

    res.json({
      message: "植物数据上链成功",
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

/**
 * 上传大型文件资产（IPFS + 链上元数据）
 */
async function uploadLargeAsset(req, res) {
  const { businessID, assetType, fileCID, fileHash, metadata } = req.body;

  if (!businessID || !assetType || !fileCID || !fileHash) {
    return res.status(400).json({ error: "businessID, assetType, fileCID, fileHash 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";

    const result = await invokeChaincode(userId, institution, "UploadLargeAsset", [
      businessID, assetType, fileCID, fileHash, JSON.stringify(metadata || {})
    ]);

    res.json({
      message: "大型文件上链成功",
      data: result.data,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ============================== 获取最新数据 ==============================

async function getLatestPlant(req, res) {
  const { plantID } = req.query;
  if (!plantID) return res.status(400).json({ error: "plantID 不能为空" });

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetLatestPlantStatus", [plantID]);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getLatestLake(req, res) {
  const { lakeID } = req.query;
  if (!lakeID) return res.status(400).json({ error: "lakeID 不能为空" });

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetLatestLakeData", [lakeID]);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getLatestAirQuality(req, res) {
  const { stationID } = req.query;
  if (!stationID) return res.status(400).json({ error: "stationID 不能为空" });

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetLatestAirQuality", [stationID]);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ============================== 获取历史数据 ==============================

async function getHistryAnimalTrack(req, res) {
  const { animalID, startDate, endDate } = req.query;
  if (!animalID || !startDate || !endDate) {
    return res.status(400).json({ error: "animalID, startDate, endDate 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetAnimalTrackByDateRange", [
      animalID, startDate, endDate
    ]);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getHistryPlant(req, res) {
  const { plantID, startDate, endDate } = req.query;
  if (!plantID || !startDate || !endDate) {
    return res.status(400).json({ error: "plantID, startDate, endDate 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetPlantHistory", [
      plantID, startDate, endDate
    ]);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getHistryLake(req, res) {
  const { lakeID, startDate, endDate } = req.query;
  if (!lakeID || !startDate || !endDate) {
    return res.status(400).json({ error: "lakeID, startDate, endDate 不能为空" });
  }

  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetLakeHistory", [
      lakeID, startDate, endDate
    ]);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ============================== 工具函数 ==============================

async function getCallerId(req, res) {
  try {
    const userId = req.user?.id || "default-user";
    const institution = req.user?.institution || "Org1";
    const result = await invokeChaincode(userId, institution, "GetCallerId", []);
    res.json({ callerId: result.data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  uploadAnimalTrackToChain,
  uploadLakeToChain,
  uploadAirQualityToChain,
  uploadPlantToChain,
  uploadLargeAsset,

  getLatestPlant,
  getLatestLake,
  getLatestAirQuality,

  getHistryAnimalTrack,
  getHistryPlant,
  getHistryLake,

  getCallerId,
};