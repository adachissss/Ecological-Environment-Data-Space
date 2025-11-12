"use strict";

const { Contract } = require("fabric-contract-api");

class EcoDataContract extends Contract {
  // ============== 辅助函数：获取所有结果 ==============
  async getAllResults(iterator) {
    const results = [];
    for await (const { key, value } of iterator) {
      const str = value.toString("utf8");
      let record;
      try {
        record = JSON.parse(str);
        record.key = key; // 可选：保留键
      } catch (e) {
        record = { value: str };
      }
      results.push(record);
    }
    return results;
  }

  // ============== 创建动物轨迹 ==============
  async CreateAnimalTrackAsset(ctx, assetID, latitude, longitude) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    const callerId = ctx.clientIdentity.getID();
    const exists = await ctx.stub.getState(assetID);
    if (exists && exists.length > 0) {
      throw new Error(`Asset ${assetID} already exists`);
    }

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(
      txTimestamp.seconds.toNumber() * 1000
    ).toISOString();
    const txID = ctx.stub.getTxID();

    const animalTrackAsset = {
      docType: "animalTrackAsset",
      assetID,
      owner: callerId,
      timestamp,
      timestampMs: txTimestamp.seconds.toNumber() * 1000,
      txID,
      latitude,
      longitude,
      status: "active",
    };

    await ctx.stub.putState(
      assetID,
      Buffer.from(JSON.stringify(animalTrackAsset))
    );

    // 复合键：owner~assetID~timestampMs (用于按时间查询)
    const trackKey = ctx.stub.createCompositeKey("track~owner~assetID~ts", [
      callerId,
      assetID,
      txTimestamp.seconds.toNumber() * 1000 + "",
    ]);
    await ctx.stub.putState(trackKey, Buffer.from("")); // 最小值

    return JSON.stringify(animalTrackAsset);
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
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    const callerId = ctx.clientIdentity.getID();
    const exists = await ctx.stub.getState(plantID);
    if (exists && exists.length > 0) {
      throw new Error(`Plant ${plantID} already exists`);
    }

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(
      txTimestamp.seconds.toNumber() * 1000
    ).toISOString();
    const txID = ctx.stub.getTxID();

    const plantAsset = {
      docType: "plantAsset",
      plantID,
      species,
      growthStatus,
      latitude,
      longitude,
      timestamp,
      timestampMs: txTimestamp.seconds.toNumber() * 1000,
      txID,
      growthStage,
      environmentConditions,
    };

    await ctx.stub.putState(plantID, Buffer.from(JSON.stringify(plantAsset)));

    // 复合键：plant~id~ts
    const plantKey = ctx.stub.createCompositeKey("plant~id~ts", [
      plantID,
      txTimestamp.seconds.toNumber() * 1000 + "",
    ]);
    await ctx.stub.putState(plantKey, Buffer.from(""));

    return JSON.stringify(plantAsset);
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
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    const callerId = ctx.clientIdentity.getID();
    const exists = await ctx.stub.getState(lakeID);
    if (exists && exists.length > 0) {
      throw new Error(`Lake ${lakeID} already exists`);
    }

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(
      txTimestamp.seconds.toNumber() * 1000
    ).toISOString();
    const txID = ctx.stub.getTxID();

    const lakeAsset = {
      docType: "lakeAsset",
      lakeID,
      name,
      waterQuality,
      temperature,
      depth,
      pollutantLevel,
      waterLevel,
      location: { latitude, longitude },
      timestamp,
      timestampMs: txTimestamp.seconds.toNumber() * 1000,
      txID,
    };

    await ctx.stub.putState(lakeID, Buffer.from(JSON.stringify(lakeAsset)));

    const lakeKey = ctx.stub.createCompositeKey("lake~id~ts", [
      lakeID,
      txTimestamp.seconds.toNumber() * 1000 + "",
    ]);
    await ctx.stub.putState(lakeKey, Buffer.from(""));

    return JSON.stringify(lakeAsset);
  }

  // ============== 创建空气质量 ==============
  async CreateAirQualityAsset(
    ctx,
    assetID,
    latitude,
    longitude,
    pm25,
    pm10,
    co2,
    temperature,
    humidity
  ) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    const callerId = ctx.clientIdentity.getID();
    const exists = await ctx.stub.getState(assetID);
    if (exists && exists.length > 0) {
      throw new Error(`Air quality asset ${assetID} already exists`);
    }

    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(
      txTimestamp.seconds.toNumber() * 1000
    ).toISOString();
    const txID = ctx.stub.getTxID();

    const airQualityAsset = {
      docType: "airQualityAsset",
      assetID,
      location: { latitude, longitude },
      timestamp,
      timestampMs: txTimestamp.seconds.toNumber() * 1000,
      pm25,
      pm10,
      co2,
      temperature,
      humidity,
      status: "normal",
      txID,
      owner: callerId,
    };

    await ctx.stub.putState(
      assetID,
      Buffer.from(JSON.stringify(airQualityAsset))
    );

    const airKey = ctx.stub.createCompositeKey("air~id~ts", [
      assetID,
      txTimestamp.seconds.toNumber() * 1000 + "",
    ]);
    await ctx.stub.putState(airKey, Buffer.from(""));

    return JSON.stringify(airQualityAsset);
  }

  // ============== 查询：动物轨迹（时间范围）==============
  async GetAnimalTrackByDateRange(ctx, animalID, startDate, endDate) {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();

    // 获取调用者（可选：限制权限）
    const callerId = ctx.clientIdentity.getID();

    const startKey = ctx.stub.createCompositeKey("track~owner~assetID~ts", [
      callerId,
      animalID,
      startMs + "",
    ]);
    const endKey = ctx.stub.createCompositeKey("track~owner~assetID~ts", [
      callerId,
      animalID,
      endMs + "~", // 范围结束
    ]);

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "track~owner~assetID~ts",
      [callerId, animalID]
    );

    const results = [];
    for await (const { key, value } of iterator) {
      const parts = ctx.stub.splitCompositeKey(key);
      const ts = parseInt(parts.attributes[2]);
      if (ts >= startMs && ts <= endMs) {
        const asset = await ctx.stub.getState(animalID);
        if (asset && asset.length > 0) {
          results.push(JSON.parse(asset.toString()));
        }
      }
    }

    // 按时间排序
    results.sort((a, b) => a.timestampMs - b.timestampMs);
    return JSON.stringify(results);
  }

  // ============== 获取植物历史（时间范围）==============
  async GetPlantHistory(ctx, plantID, startDate, endDate) {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();

    const startKey = ctx.stub.createCompositeKey("plant~id~ts", [
      plantID,
      startMs + "",
    ]);
    const endKey = ctx.stub.createCompositeKey("plant~id~ts", [
      plantID,
      endMs + "~",
    ]);

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "plant~id~ts",
      [plantID]
    );

    const results = [];
    for await (const { key } of iterator) {
      const parts = ctx.stub.splitCompositeKey(key);
      const ts = parseInt(parts.attributes[1]);
      if (ts >= startMs && ts <= endMs) {
        const data = await ctx.stub.getState(plantID);
        if (data && data.length > 0) {
          const record = JSON.parse(data.toString());
          if (record.timestampMs === ts) {
            results.push(record);
          }
        }
      }
    }

    results.sort((a, b) => a.timestampMs - b.timestampMs);
    return JSON.stringify(results);
  }

  // ============== 获取最新植物状态 ==============
  async GetLatestPlantStatus(ctx, plantID) {
    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "plant~id~ts",
      [plantID]
    );
    let latest = null;
    let maxTs = 0;

    for await (const { key } of iterator) {
      const parts = ctx.stub.splitCompositeKey(key);
      const ts = parseInt(parts.attributes[1]);
      if (ts > maxTs) {
        maxTs = ts;
        const data = await ctx.stub.getState(plantID);
        if (data && data.length > 0) {
          latest = JSON.parse(data.toString());
        }
      }
    }

    if (!latest) throw new Error(`Plant ${plantID} not found`);
    return JSON.stringify(latest);
  }

  // ============== 其他最新状态函数类似实现（空气、湖泊）==============

  async GetLatestAirQuality(ctx, assetID) {
    const iterator = await ctx.stub.getStateByPartialCompositeKey("air~id~ts", [
      assetID,
    ]);
    let latest = null;
    let maxTs = 0;

    for await (const { key } of iterator) {
      const parts = ctx.stub.splitCompositeKey(key);
      const ts = parseInt(parts.attributes[1]);
      if (ts > maxTs) {
        maxTs = ts;
        const data = await ctx.stub.getState(assetID);
        if (data && data.length > 0) {
          latest = JSON.parse(data.toString());
        }
      }
    }

    if (!latest) throw new Error(`Air quality ${assetID} not found`);
    return JSON.stringify(latest);
  }

  async GetLatestLakeData(ctx, lakeID) {
    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "lake~id~ts",
      [lakeID]
    );
    let latest = null;
    let maxTs = 0;

    for await (const { key } of iterator) {
      const parts = ctx.stub.splitCompositeKey(key);
      const ts = parseInt(parts.attributes[1]);
      if (ts > maxTs) {
        maxTs = ts;
        const data = await ctx.stub.getState(lakeID);
        if (data && data.length > 0) {
          latest = JSON.parse(data.toString());
        }
      }
    }

    if (!latest) throw new Error(`Lake ${lakeID} not found`);
    return JSON.stringify(latest);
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
      version: "1.0 (LevelDB Compatible)",
      description: "生态数据可信存储合约（LevelDB 模式）",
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
        "GetCallerId",
        "help",
      ],
      currentCaller: { mspId, callerId },
      lastUpdated: "2025-11-12",
    };

    return JSON.stringify(info, null, 2);
  }
}

module.exports = EcoDataContract;
