"use strict";
const { connectToNetwork } = require("../gateway");
const { Pool } = require("../db");

const ecodataController = {
  // ==================== 1. 创建动物轨迹 ====================
  /**
   * POST /api/eco/animal/track
   * body: { userId, institution, animalID, latitude, longitude }
   */
  async createAnimalTrack(req, res) {
    const { userId, institution, animalID, latitude, longitude } = req.body;

    if (!userId || !institution || !animalID || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "参数缺失" });
    }

    if (institution !== "org1") {
      return res.status(403).json({ error: "仅 Org1 可提交生态数据" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.submitTransaction(
        "CreateAnimalTrackAsset",
        animalID,
        latitude.toString(),
        longitude.toString()
      );

      await gateway.disconnect();

      const data = JSON.parse(result.toString());

      res.json({
        message: `动物 ${animalID} 轨迹已上链`,
        data,
      });
    } catch (error) {
      console.error("创建动物轨迹失败:", error);
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 2. 创建植物状态 ====================
  /**
   * POST /api/eco/plant
   * body: { userId, institution, plantID, species, growthStatus, latitude, longitude, growthStage, environmentConditions }
   */
  async createPlant(req, res) {
    const { userId, institution, plantID, species, growthStatus, latitude, longitude, growthStage, environmentConditions } = req.body;

    if (!userId || !institution || !plantID || !species || !growthStatus || !growthStage || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "参数缺失" });
    }

    if (institution !== "org1") {
      return res.status(403).json({ error: "仅 Org1 可提交" });
    }

    try {
      const envJson = JSON.stringify(environmentConditions || {});

      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.submitTransaction(
        "CreatePlantAsset",
        plantID,
        species,
        growthStatus,
        latitude.toString(),
        longitude.toString(),
        growthStage,
        envJson
      );

      await gateway.disconnect();

      res.json({
        message: `植物 ${plantID} 状态已上链`,
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      console.error("创建植物失败:", error);
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 3. 创建湖泊数据 ====================
  /**
   * POST /api/eco/lake
   * body: { userId, institution, lakeID, name, waterQuality, temperature, depth, pollutantLevel, waterLevel, latitude, longitude }
   */
  async createLake(req, res) {
    const { userId, institution, lakeID, name, waterQuality, temperature, depth, pollutantLevel, waterLevel, latitude, longitude } = req.body;

    if (!userId || !institution || !lakeID || waterLevel === undefined || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: "参数缺失" });
    }

    if (institution !== "org1") {
      return res.status(403).json({ error: "仅 Org1 可提交" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.submitTransaction(
        "CreateLakeAsset",
        lakeID,
        name || "",
        waterQuality || "",
        (temperature || 0).toString(),
        (depth || 0).toString(),
        pollutantLevel || "",
        waterLevel.toString(),
        latitude.toString(),
        longitude.toString()
      );

      await gateway.disconnect();

      res.json({
        message: `湖泊 ${lakeID} 数据已上链`,
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      console.error("创建湖泊数据失败:", error);
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 4. 创建空气质量 ====================
  /**
   * POST /api/eco/air
   * body: { userId, institution, stationID, latitude, longitude, pm25, pm10, co2, temperature, humidity }
   */
  async createAirQuality(req, res) {
    const { userId, institution, stationID, latitude, longitude, pm25, pm10, co2, temperature, humidity } = req.body;

    if (!userId || !institution || !stationID || latitude === undefined || longitude === undefined || pm25 === undefined || pm10 === undefined || co2 === undefined || temperature === undefined || humidity === undefined) {
      return res.status(400).json({ error: "参数缺失" });
    }

    if (institution !== "org1") {
      return res.status(403).json({ error: "仅 Org1 可提交" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.submitTransaction(
        "CreateAirQualityAsset",
        stationID,
        latitude.toString(),
        longitude.toString(),
        pm25.toString(),
        pm10.toString(),
        co2.toString(),
        temperature.toString(),
        humidity.toString()
      );

      await gateway.disconnect();

      res.json({
        message: `空气站 ${stationID} 数据已上链`,
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      console.error("创建空气质量失败:", error);
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 5. 获取最新动物轨迹 ====================
  /**
   * GET /api/eco/animal/latest?userId=&institution=&animalID=
   */
  async getLatestAnimalTrack(req, res) {
    const { userId, institution, animalID } = req.query;

    if (!userId || !institution || !animalID) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.evaluateTransaction("GetLatestAnimalTrack", animalID);

      await gateway.disconnect();

      res.json({
        message: "最新轨迹查询成功",
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      console.error("查询失败:", error);
      res.status(404).json({ error: error.message.includes("no track") ? `动物 ${animalID} 无轨迹` : error.message });
    }
  },

  // ==================== 6. 获取动物轨迹（时间范围） ====================
  /**
   * GET /api/eco/animal/range?userId=&institution=&animalID=&start=2025-11-12T00:00:00Z&end=2025-11-12T23:59:59Z
   */
  async getAnimalTrackByRange(req, res) {
    const { userId, institution, animalID, start, end } = req.query;

    if (!userId || !institution || !animalID || !start || !end) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.evaluateTransaction(
        "GetAnimalTrackByDateRange",
        animalID,
        start,
        end
      );

      await gateway.disconnect();

      const tracks = JSON.parse(result.toString());

      res.json({
        message: `共查询到 ${tracks.length} 条轨迹`,
        data: tracks,
      });
    } catch (error) {
      console.error("范围查询失败:", error);
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 7. 获取最新植物状态 ====================
  async getLatestPlant(req, res) {
    const { userId, institution, plantID } = req.query;
    if (!userId || !institution || !plantID) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);
      const result = await contract.evaluateTransaction("GetLatestPlantStatus", plantID);
      await gateway.disconnect();

      res.json({
        message: "最新植物状态查询成功",
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  },

  // ==================== 8. 获取最新空气质量 ====================
  async getLatestAirQuality(req, res) {
    const { userId, institution, stationID } = req.query;
    if (!userId || !institution || !stationID) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);
      const result = await contract.evaluateTransaction("GetLatestAirQuality", stationID);
      await gateway.disconnect();

      res.json({
        message: "最新空气质量查询成功",
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  },

  // ==================== 9. 获取最新湖泊数据 ====================
  async getLatestLake(req, res) {
    const { userId, institution, lakeID } = req.query;
    if (!userId || !institution || !lakeID) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);
      const result = await contract.evaluateTransaction("GetLatestLakeData", lakeID);
      await gateway.disconnect();

      res.json({
        message: "最新湖泊数据查询成功",
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  },

  // ==================== 10. 大文件上链（IPFS + 链上存证） ====================
  /**
   * POST /api/eco/upload
   * body: { userId, institution, assetType, fileCID, fileHash, metadata, relatedID }
   */
  async uploadLargeAsset(req, res) {
    const { userId, institution, assetType, fileCID, fileHash, metadata, relatedID } = req.body;

    if (!userId || !institution || !assetType || !fileCID || !fileHash) {
      return res.status(400).json({ error: "参数缺失" });
    }

    if (institution !== "org1") {
      return res.status(403).json({ error: "仅 Org1 可上传大文件" });
    }

    try {
      const metadataJson = JSON.stringify(metadata || {});

      const { contract, gateway } = await connectToNetwork(userId, institution);

      const result = await contract.submitTransaction(
        "UploadLargeAsset",
        assetType,
        fileCID,
        fileHash,
        metadataJson,
        relatedID || ""
      );

      await gateway.disconnect();

      res.json({
        message: `大文件 ${fileCID} 已上链存证`,
        data: JSON.parse(result.toString()),
      });
    } catch (error) {
      console.error("大文件上链失败:", error);
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 11. 获取调用者 ID ====================
  async getCallerId(req, res) {
    const { userId, institution } = req.query;
    if (!userId || !institution) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);
      const result = await contract.evaluateTransaction("GetCallerId");
      await gateway.disconnect();

      res.json({
        message: "获取 callerId 成功",
        data: { callerId: result.toString() },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // ==================== 12. help 接口 ====================
  async help(req, res) {
    const { userId, institution } = req.query;
    if (!userId || !institution) {
      return res.status(400).json({ error: "参数缺失" });
    }

    try {
      const { contract, gateway } = await connectToNetwork(userId, institution);
      const result = await contract.evaluateTransaction("help");
      await gateway.disconnect();

      res.json(JSON.parse(result.toString()));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = ecodataController;