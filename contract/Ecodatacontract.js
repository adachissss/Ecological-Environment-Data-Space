"use strict";

const { Contract } = require("fabric-contract-api");

class EcoDataContract extends Contract {
  // ============== 创建动物轨迹 ==============
  async CreateAnimalTrackAsset(ctx, animalID, eventTime, latitude, longitude) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("权限不足");

    const callerId = ctx.clientIdentity.getID();
    let timestampMs;
    try {
      timestampMs = new Date(eventTime).getTime();
      if (isNaN(timestampMs)) throw new Error();
    } catch {
      throw new Error(
        "eventTime 必须是有效 ISO 8601 格式，如 2025-11-14T19:32:23Z"
      );
    }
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
    eventTime,
    species,
    growthStatus,
    latitude,
    longitude,
    growthStage,
    environmentConditions
  ) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("权限不足");

    let timestampMs;
    try {
      timestampMs = new Date(eventTime).getTime();
      if (isNaN(timestampMs)) throw new Error();
    } catch {
      throw new Error(
        "eventTime 必须是有效 ISO 8601 格式，如 2025-11-14T19:32:23Z"
      );
    }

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
    eventTime,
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

    let timestampMs;
    try {
      timestampMs = new Date(eventTime).getTime();
      if (isNaN(timestampMs)) throw new Error();
    } catch {
      throw new Error(
        "eventTime 必须是有效 ISO 8601 格式，如 2025-11-14T19:32:23Z"
      );
    }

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
    eventTime,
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

    let timestampMs;
    try {
      timestampMs = new Date(eventTime).getTime();
      if (isNaN(timestampMs)) throw new Error();
    } catch {
      throw new Error(
        "eventTime 必须是有效 ISO 8601 格式，如 2025-11-14T19:32:23Z"
      );
    }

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

  // ============== 获取湖泊历史==============
  async GetLakeHistory(ctx, lakeID, startDate, endDate) {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "lake~id~ts",
      [lakeID]
    );
    const results = [];

    try {
      let result = await iterator.next();
      while (!result.done) {
        const { key } = result.value;
        const parts = ctx.stub.splitCompositeKey(key);
        const ts = parseInt(parts.attributes[1]);

        if (ts >= startMs && ts <= endMs) {
          const assetID = `LAKE-${lakeID}-${ts}`;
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

  // ============== 获取空气质量历史（时间范围）==============
  async GetAirQualityHistory(ctx, stationID, startDate, endDate) {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();

    if (isNaN(startMs) || isNaN(endMs)) {
      throw new Error("startDate 和 endDate 必须是有效的 ISO 8601 日期格式");
    }

    const iterator = await ctx.stub.getStateByPartialCompositeKey("air~id~ts", [
      stationID,
    ]);

    const results = [];

    try {
      let result = await iterator.next();
      while (!result.done) {
        const { key } = result.value;
        const parts = ctx.stub.splitCompositeKey(key);
        const ts = parseInt(parts.attributes[1], 10);

        // 时间范围过滤
        if (ts >= startMs && ts <= endMs) {
          const assetID = `AIR-${stationID}-${ts}`;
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

    // 按时间升序返回（方便前端绘制趋势图）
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
  // ============== 大型文件上链 ==============
  async UploadLargeAsset(
    ctx,
    businessID,
    assetType,
    fileCID,
    fileHash,
    metadata
  ) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") throw new Error("仅 Org1 可上传");

    // 检查是否已存在（防止重复）
    const exists = await ctx.stub.getState(businessID);
    if (exists && exists.length > 0) {
      throw new Error(`businessID ${businessID} 已存在`);
    }

    const timestampMs = ctx.stub.getTxTimestamp().seconds.toNumber() * 1000;

    const asset = {
      docType: "largeAsset",
      assetID: businessID, // 直接使用 businessID
      businessID, // 保留原字段
      assetType,
      fileCID,
      fileHash,
      timestamp: new Date(timestampMs).toISOString(),
      timestampMs,
      txID: ctx.stub.getTxID(),
      owner: ctx.clientIdentity.getID(),
      metadata: JSON.parse(metadata || "{}"),
      status: "active",
    };

    // 直接用 businessID 作为键写入
    await ctx.stub.putState(businessID, Buffer.from(JSON.stringify(asset)));

    return JSON.stringify(asset);
  }

  // ============== 按 businessID 精确查询 ==============
  async GetLargeAssetByID(ctx, businessID) {
    const data = await ctx.stub.getState(businessID);
    if (!data || data.length === 0) {
      throw new Error(`未找到 businessID: ${businessID}`);
    }
    return data.toString();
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
      version: "1.0.7",
      description: "生态数据可信存储合约,修改了上一版,无法提交历史数据的痛点",
      database: "LevelDB",
      availableFunctions: [
        "CreateAnimalTrackAsset",
        "CreatePlantAsset",
        "CreateLakeAsset",
        "CreateAirQualityAsset",
        "UploadLargeAsset",

        "GetLatestPlantStatus",
        "GetLatestAirQuality",
        "GetLatestLakeData",
        "GetLatestAnimalTrack",
        "GetLargeAssetByID",

        "GetAnimalTrackByDateRange",
        "GetPlantHistory",
        "GetLakeHistory",
        "GetAirQualityHistory",

        "GetCallerId",
        "help",
      ],
      currentCaller: { mspId, callerId },
      lastUpdated: "2025-11-18",
      sequence: "6",
    };

    return JSON.stringify(info, null, 2);
  }
}

module.exports = EcoDataContract;
