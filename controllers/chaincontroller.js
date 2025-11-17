const { connectToNetwork } = require("../gateway");
//极致的业务,极致的职责分离

/**
 * 通用调用链码函数
 */
async function invokeChaincode(userId, institution, funcName, args) {
  const { contract, gateway } = await connectToNetwork(userId, institution);
  try {
    const result = await contract.submitTransaction(funcName, ...args);
    const data = JSON.parse(result.toString());
    await gateway.disconnect();
    return data;
  } catch (error) {
    await gateway.disconnect();
    throw error;
  }
}

/**
 * 上传动物轨迹到区块链
 * @param {string} animalID
 * @param {string} eventTime ISO 8601
 * @param {number|string} latitude
 * @param {number|string} longitude
 * @param {string} userId
 * @param {string} institution
 * @returns {object}
 */
async function uploadAnimalTrackToChain(
  animalID,
  eventTime,
  latitude,
  longitude,
  userId = "default-user",
  institution = "Org1"
) {
  if (!animalID || !eventTime || !latitude || !longitude ) {
    throw new Error("animalID, eventTime, latitude, longitude 不能为空");
  }

  return await invokeChaincode(userId, institution, "CreateAnimalTrackAsset", [
    animalID,
    eventTime,
    latitude.toString(),
    longitude.toString(),
  ]);
}

/**
 * 上传湖泊数据
 */
async function uploadLakeToChain(
  lakeID,
  name,
  eventTime,
  waterQuality,
  temperature,
  depth,
  pollutantLevel,
  waterLevel,
  latitude,
  longitude,
  userId = "default-user",
  institution = "Org1"
) {
  if (!lakeID || !eventTime || !latitude || !longitude) {
    throw new Error("lakeID, eventTime, latitude, longitude 不能为空");
  }

  return await invokeChaincode(userId, institution, "CreateLakeAsset", [
    lakeID,
    name || "",
    eventTime,
    (waterQuality ?? 0).toString(),
    (temperature ?? 0).toString(),
    (depth ?? 0).toString(),
    (pollutantLevel ?? 0).toString(),
    (waterLevel ?? 0).toString(),
    latitude.toString(),
    longitude.toString(),
  ]);
}

/**
 * 上传空气质量
 */
async function uploadAirQualityToChain(
  stationID,
  eventTime,
  latitude,
  longitude,
  pm25,
  pm10,
  co2,
  temperature,
  humidity,
  userId = "default-user",
  institution = "Org1"
) {
  if (!stationID || !eventTime || !latitude || !longitude) {
    throw new Error("stationID, eventTime, latitude, longitude 不能为空");
  }

  return await invokeChaincode(userId, institution, "CreateAirQualityAsset", [
    stationID,
    eventTime,
    latitude.toString(),
    longitude.toString(),
    (pm25 ?? 0).toString(),
    (pm10 ?? 0).toString(),
    (co2 ?? 0).toString(),
    (temperature ?? 0).toString(),
    (humidity ?? 0).toString(),
  ]);
}

/**
 * 上传植物数据
 */
async function uploadPlantToChain(
  plantID,
  eventTime,
  species,
  growthStatus,
  latitude,
  longitude,
  growthStage,
  environmentConditions,
  userId = "default-user",
  institution = "Org1"
) {
  if (!plantID || !eventTime || !latitude || !longitude) {
    throw new Error("plantID, eventTime, latitude, longitude 不能为空");
  }

  return await invokeChaincode(userId, institution, "CreatePlantAsset", [
    plantID,
    eventTime,
    species || "",
    growthStatus || "",
    latitude.toString(),
    longitude.toString(),
    growthStage || "",
    JSON.stringify(environmentConditions || {}),
  ]);
}

/**
 * 上传大型文件
 */
async function uploadLargeAsset(
  businessID,
  assetType,
  fileCID,
  fileHash,
  metadata = {},
  userId = "default-user",
  institution = "Org1"
) {
  if (!businessID || !assetType || !fileCID || !fileHash) {
    throw new Error("businessID, assetType, fileCID, fileHash 不能为空");
  }

  return await invokeChaincode(userId, institution, "UploadLargeAsset", [
    businessID,
    assetType,
    fileCID,
    fileHash,
    JSON.stringify(metadata),
  ]);
}

// ============================== 查询最新 ==============================

async function getLatestPlant(
  plantID,
  userId = "default-user",
  institution = "Org1"
) {
  if (!plantID) throw new Error("plantID 不能为空");
  return await invokeChaincode(userId, institution, "GetLatestPlantStatus", [
    plantID,
  ]);
}

async function getLatestLake(
  lakeID,
  userId = "default-user",
  institution = "Org1"
) {
  if (!lakeID) throw new Error("lakeID 不能为空");
  return await invokeChaincode(userId, institution, "GetLatestLakeData", [
    lakeID,
  ]);
}

async function getLatestAirQuality(
  stationID,
  userId = "default-user",
  institution = "Org1"
) {
  if (!stationID) throw new Error("stationID 不能为空");
  return await invokeChaincode(userId, institution, "GetLatestAirQuality", [
    stationID,
  ]);
}

// ============================== 查询历史 ==============================

async function getHistryAnimalTrack(
  animalID,
  startDate,
  endDate,
  userId = "default-user",
  institution = "Org1"
) {
  if (!animalID || !startDate || !endDate) {
    throw new Error("animalID, startDate, endDate 不能为空");
  }
  return await invokeChaincode(
    userId,
    institution,
    "GetAnimalTrackByDateRange",
    [animalID, startDate, endDate]
  );
}

async function getHistryPlant(
  plantID,
  startDate,
  endDate,
  userId = "default-user",
  institution = "Org1"
) {
  if (!plantID || !startDate || !endDate) {
    throw new Error("plantID, startDate, endDate 不能为空");
  }
  return await invokeChaincode(userId, institution, "GetPlantHistory", [
    plantID,
    startDate,
    endDate,
  ]);
}

async function getHistryLake(
  lakeID,
  startDate,
  endDate,
  userId = "default-user",
  institution = "Org1"
) {
  if (!lakeID || !startDate || !endDate) {
    throw new Error("lakeID, startDate, endDate 不能为空");
  }
  return await invokeChaincode(userId, institution, "GetLakeHistory", [
    lakeID,
    startDate,
    endDate,
  ]);
}

async function getHistryAirQuality(
  stationID,
  startDate,
  endDate,
  userId = "default-user",
  institution = "Org1"
) {
  if (!stationID || !startDate || !endDate) {
    throw new Error("stationID, startDate, endDate 不能为空");
  }
  return await invokeChaincode(userId, institution, "GetAirQualityHistory", [
    stationID,
    startDate,
    endDate,
  ]);
}

async function getCallerId(userId = "default-user", institution = "Org1") {
  return await invokeChaincode(userId, institution, "GetCallerId", []);
}

module.exports.uploadAnimalTrackToChain = uploadAnimalTrackToChain;
module.exports.uploadLakeToChain = uploadLakeToChain;
module.exports.uploadAirQualityToChain = uploadAirQualityToChain;
module.exports.uploadPlantToChain = uploadPlantToChain;
module.exports.uploadLargeAsset = uploadLargeAsset;
module.exports.getLatestPlant = getLatestPlant;
module.exports.getLatestLake = getLatestLake;
module.exports.getLatestAirQuality = getLatestAirQuality;
module.exports.getHistryAnimalTrack = getHistryAnimalTrack;
module.exports.getHistryPlant = getHistryPlant;
module.exports.getHistryLake = getHistryLake;
module.exports.getHistryAirQuality = getHistryAirQuality;
module.exports.getCallerId = getCallerId;