"use strict";

const { Contract } = require("fabric-contract-api");

class EcoDataContract extends Contract {
  

  // ============== 创建动物轨迹 ==============
  async CreateAnimalTrackAsset(ctx, animalID, latitude, longitude) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("权限不足");

    const callerId = ctx.clientIdentity.getID();
    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestampMs = txTimestamp.seconds.toNumber() * 1000;

    // 生成唯一assetID
    const assetID = `TRACK-${animalID}-${timestampMs}`;

    const asset = {
      docType: "animalTrackAsset",
      assetID,
      animalID, // 新增：业务实体ID
      owner: callerId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      timestamp: new Date(timestampMs).toISOString(),
      timestampMs,
      txID: ctx.stub.getTxID(),
      status: "active",
    };

    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    // 复合键：按动物+时间查询
    const indexKey = ctx.stub.createCompositeKey("track~animal~ts", [
      animalID,
      timestampMs + "",
    ]);
    await ctx.stub.putState(indexKey, Buffer.from("\0"));

    // 最新位置索引
    const latestKey = `latest~animal~${animalID}`;
    await ctx.stub.putState(latestKey, Buffer.from(assetID));

    return JSON.stringify(asset);
  }

  // ============== 创建植物对象 ==============
  async CreatePlantAsset(
    ctx,
    plantID,
    species,
    growthStatus,
    latitude,
    longitude,
    growthStage,
    environmentConditions
  ) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("权限不足");

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestampMs = txTimestamp.seconds.toNumber() * 1000;
    const assetID = `PLANT-${plantID}-${timestampMs}`;

    const asset = {
      docType: "plantAsset",
      assetID,
      plantID,
      species,
      growthStatus,
      latitude,
      longitude,
      growthStage,
      environmentConditions: JSON.parse(environmentConditions),
      timestamp: new Date(timestampMs).toISOString(),
      timestampMs,
      txID: ctx.stub.getTxID(),
    };

    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    const indexKey = ctx.stub.createCompositeKey("plant~id~ts", [
      plantID,
      timestampMs + "",
    ]);
    await ctx.stub.putState(indexKey, Buffer.from("\0"));

    const latestKey = `latest~plant~${plantID}`;
    await ctx.stub.putState(latestKey, Buffer.from(assetID));

    return JSON.stringify(asset);
  }

  // ============== 创建湖泊数据 ==============
  async CreateLakeAsset(
    ctx,
    lakeID,
    name,
    waterQuality,
    temperature,
    depth,
    pollutantLevel,
    waterLevel,
    latitude,
    longitude
  ) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("权限不足");

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestampMs = txTimestamp.seconds.toNumber() * 1000;
    const assetID = `LAKE-${lakeID}-${timestampMs}`;

    const asset = {
      docType: "lakeAsset",
      assetID,
      lakeID,
      name,
      waterQuality,
      temperature,
      depth,
      pollutantLevel,
      waterLevel,
      location: { latitude, longitude },
      timestamp: new Date(timestampMs).toISOString(),
      timestampMs,
      txID: ctx.stub.getTxID(),
    };

    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    const indexKey = ctx.stub.createCompositeKey("lake~id~ts", [
      lakeID,
      timestampMs + "",
    ]);
    await ctx.stub.putState(indexKey, Buffer.from("\0"));

    const latestKey = `latest~lake~${lakeID}`;
    await ctx.stub.putState(latestKey, Buffer.from(assetID));

    return JSON.stringify(asset);
  }

  // ============== 创建空气质量 ==============
  async CreateAirQualityAsset(
    ctx,
    stationID,
    latitude,
    longitude,
    pm25,
    pm10,
    co2,
    temperature,
    humidity
  ) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("权限不足");

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestampMs = txTimestamp.seconds.toNumber() * 1000;
    const assetID = `AIR-${stationID}-${timestampMs}`;

    const asset = {
      docType: "airQualityAsset",
      assetID,
      stationID,
      location: { latitude, longitude },
      pm25,
      pm10,
      co2,
      temperature,
      humidity,
      timestamp: new Date(timestampMs).toISOString(),
      timestampMs,
      txID: ctx.stub.getTxID(),
      status: "normal",
    };

    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    const indexKey = ctx.stub.createCompositeKey("air~id~ts", [
      stationID,
      timestampMs + "",
    ]);
    await ctx.stub.putState(indexKey, Buffer.from("\0"));

    const latestKey = `latest~air~${stationID}`;
    await ctx.stub.putState(latestKey, Buffer.from(assetID));

    return JSON.stringify(asset);
  }

  // ============== 查询：动物轨迹（时间范围）==============
  async GetAnimalTrackByDateRange(ctx, animalID, startDate, endDate) {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "track~animal~ts",
      [animalID]
    );
    const results = [];

    try {
      let result = await iterator.next();
      while (!result.done) {
        const { key } = result.value;
        const parts = ctx.stub.splitCompositeKey(key);
        const ts = parseInt(parts.attributes[1]);

        if (ts >= startMs && ts <= endMs) {
          const assetID = `TRACK-${animalID}-${ts}`;
          const data = await ctx.stub.getState(assetID);
          if (data && data.length > 0) {
            results.push(JSON.parse(data.toString()));
          }
        }
        result = await iterator.next();
      }
    } finally {
      await iterator.close();
    }

    results.sort((a, b) => a.timestampMs - b.timestampMs);
    return JSON.stringify(results);
  }

  // ============== 获取植物历史（时间范围）==============
  async GetPlantHistory(ctx, plantID, startDate, endDate) {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "plant~id~ts",
      [plantID]
    );
    const results = [];

    try {
      let result = await iterator.next();
      while (!result.done) {
        const { key } = result.value;
        const parts = ctx.stub.splitCompositeKey(key);
        const ts = parseInt(parts.attributes[1]);

        if (ts >= startMs && ts <= endMs) {
          const assetID = `PLANT-${plantID}-${ts}`;
          const data = await ctx.stub.getState(assetID);
          if (data && data.length > 0) {
            results.push(JSON.parse(data.toString()));
          }
        }
        result = await iterator.next();
      }
    } finally {
      await iterator.close();
    }

    results.sort((a, b) => a.timestampMs - b.timestampMs);
    return JSON.stringify(results);
  }
  // ============== 获取最新植物状态 ==============
  async GetLatestPlantStatus(ctx, plantID) {
    const latestKey = `latest~plant~${plantID}`;
    const assetIDBytes = await ctx.stub.getState(latestKey);
    if (!assetIDBytes || assetIDBytes.length === 0) {
      throw new Error(`Plant ${plantID} not found`);
    }
    const assetID = assetIDBytes.toString();
    const data = await ctx.stub.getState(assetID);
    return data.toString();
  }
  // ============== 获取动物的最新状态================
  async GetLatestAnimalTrack(ctx, animalID) {
    const latestKey = `latest~animal~${animalID}`;
    const assetIDBytes = await ctx.stub.getState(latestKey);
    if (!assetIDBytes || assetIDBytes.length === 0) {
      throw new Error(`Animal ${animalID} has no track`);
    }
    const assetID = assetIDBytes.toString();
    const data = await ctx.stub.getState(assetID);
    return data.toString();
  }
  // ============== 获取最新空气状态 ==============
  async GetLatestAirQuality(ctx, stationID) {
    const latestKey = `latest~air~${stationID}`;
    const assetIDBytes = await ctx.stub.getState(latestKey);
    if (!assetIDBytes || assetIDBytes.length === 0) {
      throw new Error(`Air quality station ${stationID} not found`);
    }
    const assetID = assetIDBytes.toString();
    const data = await ctx.stub.getState(assetID);
    return data.toString();
  }
  // ============== 获取最新湖泊状态 ==============
  async GetLatestLakeData(ctx, lakeID) {
    const latestKey = `latest~lake~${lakeID}`;
    const assetIDBytes = await ctx.stub.getState(latestKey);
    if (!assetIDBytes || assetIDBytes.length === 0) {
      throw new Error(`Lake ${lakeID} not found`);
    }
    const assetID = assetIDBytes.toString();
    const data = await ctx.stub.getState(assetID);
    return data.toString();
  }

  /**
   * 通用大文件上链接口
   * @param {Context} ctx
   * @param {string} assetType      // "image", "audio", "video", "remoteSensing"
   * @param {string} fileCID        // IPFS 返回的 CID
   * @param {string} fileHash       // SHA256(file)
   * @param {object} metadata       // 结构化元数据（必填）
   * @param {string} relatedID      // 关联实体ID（如 animalID, lakeID）
   * @returns {string} assetID
   */
  async UploadLargeAsset(
    ctx,
    assetType,
    fileCID,
    fileHash,
    metadata,
    relatedID
  ) {
    // 权限检查
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("仅数据提供方可上传");

    // 生成唯一assetID
    const timestampMs = ctx.stub.getTxTimestamp().seconds.toNumber() * 1000;
    const assetID = `${assetType.toUpperCase()}-${
      relatedID || "UNKNOWN"
    }-${timestampMs}`;

    // 组装通用资产结构
    const asset = {
      docType: "largeAsset",
      assetID,
      assetType, // image / audio / video / remoteSensing
      fileCID, // ipfs://Qm...
      fileHash, // sha256:abc123...
      timestamp: new Date(timestampMs).toISOString(),
      timestampMs,
      txID: ctx.stub.getTxID(),
      owner: ctx.clientIdentity.getID(),
      relatedID, // 关联实体
      metadata: metadata || {}, // 结构化元数据
      status: "active",
    };

    // 写入世界状态
    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    // 复合键索引（支持按类型、关联ID、时间查询）
    const typeIndex = ctx.stub.createCompositeKey("type~related~ts", [
      assetType,
      relatedID || "",
      timestampMs + "",
    ]);
    await ctx.stub.putState(typeIndex, Buffer.from(""));

    const latestIndex = ctx.stub.createCompositeKey("latest~type~related", [
      assetType,
      relatedID || "",
    ]);
    await ctx.stub.putState(latestIndex, Buffer.from(assetID));

    return JSON.stringify(asset);
  }

  // ============== 获取调用者ID ==============
  async GetCallerId(ctx) {
    return ctx.clientIdentity.getID();
  }

  // ============== help 函数 ==============
  async help(ctx) {
    const mspId = ctx.clientIdentity.getMSPID();
    const callerId = ctx.clientIdentity.getID();

    const info = {
      chaincodeName: "Econdatacontract",
      version: "1.0.4",
      description: "生态数据可信存储合约,解决了上一个版本的历史朔源问题",
      database: "LevelDB",
      availableFunctions: [
        "CreateAnimalTrackAsset",
        "CreatePlantAsset",
        "CreateLakeAsset",
        "CreateAirQualityAsset",
        "GetLatestPlantStatus",
        "GetLatestAirQuality",
        "GetLatestLakeData",
        "UploadLargeAsset",
        "GetLatestAnimalTrack",
        "GetAnimalTrackByDateRange",
        "GetPlantHistory",
        "GetCallerId",
        "help",
      ],
      currentCaller: { mspId, callerId },
      lastUpdated: "2025-11-12",
      sequence: "4",
    };

    return JSON.stringify(info, null, 2);
  }
}

module.exports = EcoDataContract;
