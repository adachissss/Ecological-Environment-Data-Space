"use strict";

const { Contract } = require("fabric-contract-api");

class EcoDataContract extends Contract {
  async CreateAnimalTrackAsset(ctx, assetID, latitude, longitude) {
    // 获取调用者的组织身份
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    // 获取调用者ID
    const callerId = ctx.clientIdentity.getID();

    // 检查资产是否已经存在
    const exists = await ctx.stub.getState(assetID);
    if (exists && exists.length > 0) {
      throw new Error(`Asset ${assetID} already exists`);
    }

    // 获取区块编号
    const blockNumber = ctx.stub.getTxID(); // 这个字段可以视作区块编号的引用

    // 获取当前的时间戳
    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(txTimestamp.seconds.low * 1000).toISOString();

    // 创建动物轨迹数据
    const animalTrackAsset = {
      docType: "animalTrackAsset", // 数据类型标识
      assetID: assetID, // 动物的唯一标识符
      owner: callerId, // 数据提供者
      timestamp: timestamp, // 记录时间戳
      blockNumber: blockNumber, // 区块编号
      latitude: latitude, // 纬度
      longitude: longitude, // 经度
      status: "active", // 当前状态，假设“active”表示活动中的动物
    };

    // 将动物轨迹数据存储到账本
    await ctx.stub.putState(
      assetID,
      Buffer.from(JSON.stringify(animalTrackAsset))
    );

    // 创建复合键来索引数据：根据所有者和assetID进行复合索引
    const ownerCompositeKey = ctx.stub.createCompositeKey("owner~assetID", [
      callerId,
      assetID,
    ]);

    // 存储复合键到账本中
    await ctx.stub.putState(ownerCompositeKey, Buffer.from("\u0000"));

    // 返回存储的数据对象
    return JSON.stringify(animalTrackAsset);
  }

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
    // 获取调用者的组织身份
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    // 获取调用者ID
    const callerId = ctx.clientIdentity.getID();

    // 检查植物对象是否已经存在
    const exists = await ctx.stub.getState(plantID);
    if (exists && exists.length > 0) {
      throw new Error(`Plant ${plantID} already exists`);
    }

    // 获取区块编号（此方法获取的是区块链当前区块的编号）
    const blockNumber = ctx.stub.getTxID(); // 可用交易ID做区块编号标识

    // 获取当前的时间戳
    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(txTimestamp.seconds.low * 1000).toISOString();

    // 创建植物对象数据
    const plantAsset = {
      docType: "plantAsset", // 数据类型标识
      plantID: plantID, // 植物的唯一标识符
      species: species, // 植物的种类
      growthStatus: growthStatus, // 植物的生长状态
      latitude: latitude, // 植物的纬度
      longitude: longitude, // 植物的经度
      timestamp: timestamp, // 记录时间戳
      blockNumber: blockNumber, // 区块编号
      growthStage: growthStage, // 植物的生长阶段
      environmentConditions: environmentConditions, // 环境条件（如温度、湿度等）
    };

    // 将植物对象数据存储到账本
    await ctx.stub.putState(plantID, Buffer.from(JSON.stringify(plantAsset)));

    // 创建复合键来索引数据：根据所有者和plantID进行复合索引
    const ownerCompositeKey = ctx.stub.createCompositeKey("owner~plantID", [
      callerId,
      plantID,
    ]);
    const statusCompositeKey = ctx.stub.createCompositeKey("status~plantID", [
      growthStatus,
      plantID,
    ]);

    // 存储复合键到账本中
    await ctx.stub.putState(ownerCompositeKey, Buffer.from("\u0000"));
    await ctx.stub.putState(statusCompositeKey, Buffer.from("\u0000"));

    // 返回存储的数据对象
    return JSON.stringify(plantAsset);
  }

  /**
   * 获取调用者的身份ID
   * @param {*} ctx
   * @returns
   */
  async GetCallerId(ctx) {
    const callerId = ctx.clientIdentity.getID();
    return callerId;
  }

  /**
   * 查看链码基本信息与版本
   * 可由任意 MSP 调用，用于链码自检与说明
   * @param {*} ctx
   * @returns {string}
   */

  /**
   * 用于查询可使用的链码,同时验证链码的可用性
   * @param {*} ctx
   * @returns
   */
  async help(ctx) {
    const mspId = ctx.clientIdentity.getMSPID();
    const callerId = ctx.clientIdentity.getID();

    const info = {
      chaincodeName: "Econdatacontract",
      version: "1",
      description: "Econdatacontract生态智能合约,生态信息可信存储",
      organization: "Fabric Multi-Org Network (Org1 / Org2 / Org3)",
      availableFunctions: ["help(ctx)"],
      permissionPolicy: {
        Org1MSP: [],
        Org2MSP: [],
        Org3MSP: [],
      },
      currentCaller: {
        mspId,
        callerId,
      },
      sequence: "1",
      lastUpdated: "2025-11-11",
      content: "第一版生态环境智链",
    };

    return JSON.stringify(info, null, 2);
  }
}

module.exports = EcoDataContract;
