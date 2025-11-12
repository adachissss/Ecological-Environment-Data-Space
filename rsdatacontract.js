"use strict";

const { Contract } = require("fabric-contract-api");

class RSDataContract extends Contract {
  //区块链初始化函数
  async Init(ctx) {
    console.info("Chaincode initialized");
    return;
  }

  /**
   * 资产创建逻辑
   * 包含对各种资产的创建
   * 遥感资产的创建
   * 脱敏报告的创建
   * 质量报告的创建
   * 评估报告的创建
   * 身份报告的创建
   * 统一使用区块链默认的数据库leveldb进行存储
   * 结合复合键进行快速查询
   */
  async CreateRsdataAsset(ctx, assetID, ownerName, fileHash) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    const callerId = ctx.clientIdentity.getID();

    // 检查资产是否已经存在
    const exists = await ctx.stub.getState(assetID);
    if (exists && exists.length > 0) {
      throw new Error(`Asset ${assetID} already exists`);
    }

    // 创建资产数据
    const asset = {
      docType: "rsAsset",
      assetID: assetID,
      owner: callerId,
      ownerName: ownerName,
      usageOwner: [callerId],
      fileHash: fileHash,
      status: "Available",
    };

    // 存储资产到公共账本
    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    const ownerCompositeKey = ctx.stub.createCompositeKey("owner~assetID", [
      callerId,
      assetID,
    ]);
    const statusCompositeKey = ctx.stub.createCompositeKey("status~assetID", [
      asset.status,
      assetID,
    ]);
    const usageOwnerCompositeKey = ctx.stub.createCompositeKey(
      "usageOwner~assetID",
      [callerId, assetID]
    );

    await ctx.stub.putState(ownerCompositeKey, Buffer.from("\u0000"));
    await ctx.stub.putState(statusCompositeKey, Buffer.from("\u0000"));
    await ctx.stub.putState(usageOwnerCompositeKey, Buffer.from("\u0000"));

    const txId = ctx.stub.getTxID();
    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(txTimestamp.seconds.low * 1000).toISOString();

    const operationRecord = {
      operationType: "Create",
      txId: txId,
      timestamp: timestamp,
      isDelete: false,
      details: `Asset ${assetID} created by ${callerId}`,
    };

    const logCompositeKey = ctx.stub.createCompositeKey(
      "operationLog~assetID~txId",
      [assetID, txId]
    );
    await ctx.stub.putState(
      logCompositeKey,
      Buffer.from(JSON.stringify(operationRecord))
    );

    return JSON.stringify(asset);
  }

  /**
   * 通用报告创建函数（Org1成员提交报告）
   * @param {*} ctx
   * @param {string} reportType 报告类型（Quality / Desensitization / Evaluation / IdentityVerification）
   * @param {string} reportID 报告 ID
   * @param {string} reportContent 报告内容
   * @param {string} assetID 资产 ID
   * @param {string} submitterCallerId 实际提交人
   */
  async CreateReport(
    ctx,
    reportType,
    reportID,
    reportContent,
    assetID,
    submitterCallerId
  ) {
    const mspId = ctx.clientIdentity.getMSPID();

    // 仅 Org1MSP 可执行
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error("只有数据提供方成员(Org1MSP)才能提交报告");
    }

    // 检查报告是否已存在
    const exists = await ctx.stub.getState(reportID);
    if (exists && exists.length > 0) {
      throw new Error(`Report ${reportID} 已存在`);
    }

    // 校验 assetID
    if (!assetID || assetID.trim() === "") {
      throw new Error("无效的 assetID，不能为空");
    }

    //校验 asset是否存在
    const assetBuf = await ctx.stub.getState(assetID);
    if (!assetBuf || assetBuf.length === 0) {
      throw new Error(`Cannot create report: asset ${assetID} does not exist`);
    }

    // 创建报告对象
    const report = {
      docType: reportType,
      submitter: submitterCallerId,
      assetID,
      reportID,
      reportContent,
      verificationSuccess: true,
      status: "Available",
      timestamp: new Date().toISOString(),
    };

    // 创建复合键索引
    const statusCompositeKey = ctx.stub.createCompositeKey("status~reportID", [
      report.status,
      reportID,
    ]);
    const submitterCompositeKey = ctx.stub.createCompositeKey(
      "submitter~reportID",
      [submitterCallerId, reportID]
    );
    const assetCompositeKey = ctx.stub.createCompositeKey("asset~reportID", [
      assetID,
      reportID,
    ]);

    // 写入账本
    await ctx.stub.putState(reportID, Buffer.from(JSON.stringify(report)));
    await ctx.stub.putState(statusCompositeKey, Buffer.from("\u0000"));
    await ctx.stub.putState(submitterCompositeKey, Buffer.from("\u0000"));
    await ctx.stub.putState(assetCompositeKey, Buffer.from("\u0000"));

    return JSON.stringify(report);
  }

  /**
   * 查询逻辑
   * 查询遥感资产
   * 遥感资产获取
   * 遥感资产转让
   */

  /**
   * 读取资产，权限限制: Org1MSP 和 Org2MSP 成员 + 必须是资产所有者
   *
   * @param {*} ctx
   * @param {*} assetID
   * @returns
   */
  async ReadAsset(ctx, assetID) {
    const callerId = ctx.clientIdentity.getID();
    const mspId = ctx.clientIdentity.getMSPID();

    // 只允许 Org1MSP 和 Org2MSP 的成员查询
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error("Only Org1 and Org2 members are allowed to query assets");
    }

    // 从账本中读取资产
    const assetBytes = await ctx.stub.getState(assetID);

    if (!assetBytes || assetBytes.length === 0) {
      throw new Error(`The asset ${assetID} does not exist in the ledger`);
    }

    // 读取后增加权限细化校验（可选）
    const asset = JSON.parse(assetBytes.toString());
    // 允许当前所有者或拥有使用权的成员读取
    if (
      asset.owner !== callerId &&
      !(Array.isArray(asset.usageOwner) && asset.usageOwner.includes(callerId))
    ) {
      throw new Error("caller has no permission to read this asset");
    }
    // 将 Buffer 转换为 JSON 对象

    return JSON.stringify(asset);
  }

  /**
   * 转移资产，权限限制: 只有 Org1MSP 的成员才能转移
   *
   * @param {*} ctx
   * @param {*} assetID
   * @param {*} newOwnerId newOwner的callerId
   * @param {*} newOwnerName newOwner的userId
   * @returns
   */
  async TransferAsset(ctx, assetID, newOwnerId, newOwnerName) {
    const mspId = ctx.clientIdentity.getMSPID();

    // 只允许 Org1MSP 的成员进行操作
    if (mspId !== "Org1MSP") {
      throw new Error("只有数据提供方成员才能执行此操作");
    }

    const callerId = ctx.clientIdentity.getID();

    // 从账本中获取资产数据
    const assetBytes = await ctx.stub.getState(assetID);
    if (!assetBytes || assetBytes.length === 0) {
      throw new Error(`Asset ${assetID} does not exist in the ledger`);
    }

    const asset = JSON.parse(assetBytes.toString());

    // 检查资产是否可转移
    if (asset.status !== "Available") {
      throw new Error(`Asset ${assetID} is not available for transfer`);
    }

    // 检查当前所有者是否为转移人
    if (asset.owner !== callerId) {
      throw new Error("只有当前所有者才有权限转移该资产");
    }

    // 防止转让给自己
    if (callerId === newOwnerId) {
      throw new Error("无法转让给自己");
    }

    // 删除旧的复合键
    const oldOwnerCompositeKey = ctx.stub.createCompositeKey("owner~assetID", [
      asset.owner,
      assetID,
    ]);
    await ctx.stub.deleteState(oldOwnerCompositeKey);

    // 更新资产数据
    asset.owner = newOwnerId;
    asset.ownerName = newOwnerName;
    asset.status = "Available";

    // 如果没有使用权数组，初始化为空数组
    if (!Array.isArray(asset.usageOwner)) {
      asset.usageOwner = [];
    }

    // 如果新的所有者没有使用权，添加使用权
    if (!asset.usageOwner.includes(newOwnerId)) {
      asset.usageOwner.push(newOwnerId);
      const usageOwnerCompositeKey = ctx.stub.createCompositeKey(
        "usageOwner~assetID",
        [newOwnerId, assetID]
      );
      await ctx.stub.putState(usageOwnerCompositeKey, Buffer.from("\u0000"));
    }

    // 创建新的复合键
    const newOwnerCompositeKey = ctx.stub.createCompositeKey("owner~assetID", [
      asset.owner,
      assetID,
    ]);

    // 将资产数据存储回账本
    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    // 为新的所有者创建复合键
    await ctx.stub.putState(newOwnerCompositeKey, Buffer.from("\u0000"));

    // 记录转移操作到公共日志
    const txId = ctx.stub.getTxID();
    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(txTimestamp.seconds.low * 1000).toISOString();
    const operationRecord = {
      operationType: "Transfer",
      txId: txId,
      timestamp: timestamp,
      isDelete: false,
      details: `Asset ${assetID} transferred to ${newOwnerId}`,
    };
    const logCompositeKey = ctx.stub.createCompositeKey(
      "operationLog~assetID~txId",
      [assetID, txId]
    );
    await ctx.stub.putState(
      logCompositeKey,
      Buffer.from(JSON.stringify(operationRecord))
    );

    return JSON.stringify(asset);
  }

  /**
   * 获取所有资产，权限限制: 只有 Org1 和 Org2 的成员才能查询
   *
   * @param {*} ctx
   * @returns
   */
  async GetAllAssets(ctx) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error("Only Org1 and Org2 members are allowed to query assets");
    }

    // 从账本范围查询所有资产
    const iterator = await ctx.stub.getStateByRange("", "");

    const allResults = [];
    try {
      while (true) {
        const res = await iterator.next();
        if (res.value) {
          const str = res.value.value.toString("utf8");
          if (str) {
            const rec = JSON.parse(str);
            if (rec.docType === "rsAsset") allResults.push(rec);
          }
        }
        if (res.done) break;
      }
    } finally {
      if (iterator.close) await iterator.close();
    }
    return JSON.stringify(allResults);
  }

  /**
   * 查询资产通过所有权，权限限制: 只有 Org1 和 Org2 的成员可以查询
   *
   * @param {*} ctx
   * @returns
   */
  async QueryAssetsByOwner(ctx) {
    const callerId = ctx.clientIdentity.getID();
    const mspId = ctx.clientIdentity.getMSPID();

    // 只允许 Org1MSP 和 Org2MSP 的成员查询
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error("Only Org1 and Org2 members are allowed to query assets");
    }

    // 使用部分复合键查询，查询所有所有者为 callerId 的资产
    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "owner~assetID",
      [callerId]
    );

    const results = [];
    while (true) {
      const res = await iterator.next();
      if (res.value && res.value.value.toString("utf8") !== "") {
        const key = res.value.key;
        const splitKey = ctx.stub.splitCompositeKey(key);
        const assetID = splitKey.attributes[1];

        // 从账本读取资产信息
        const assetJSON = await ctx.stub.getState(assetID);
        if (assetJSON && assetJSON.length > 0) {
          results.push(JSON.parse(assetJSON.toString()));
        }
      }
      if (res.done) break;
    }

    return JSON.stringify(results);
  }

  /**
   * 查询资产通过状态，权限限制: 只有 Org1 和 Org2 的成员可以查询
   *
   * @param {*} ctx
   * @param {*} status
   * @returns
   */
  async QueryAssetsByStatus(ctx, status) {
    const mspId = ctx.clientIdentity.getMSPID();

    // 只允许 Org1MSP 和 Org2MSP 的成员查询
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error("Only Org1 and Org2 members are allowed to query assets");
    }

    // 使用部分复合键查询符合指定状态的资产
    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "status~assetID",
      [status]
    );

    const results = [];
    while (true) {
      const res = await iterator.next();
      if (res.value && res.value.value.toString("utf8") !== "") {
        const key = res.value.key;
        const splitKey = ctx.stub.splitCompositeKey(key);
        const assetID = splitKey.attributes[1];

        // 从账本中获取资产信息
        const assetJSON = await ctx.stub.getState(assetID);
        if (assetJSON && assetJSON.length > 0) {
          results.push(JSON.parse(assetJSON.toString()));
        }
      }
      if (res.done) break;
    }

    return JSON.stringify(results);
  }

  /**
   * 查询资产通过使用权，权限限制: 只有 Org1 和 Org2 的成员可以查询
   *
   * @param {*} ctx
   * @returns
   */
  async QueryAssetsByUsageOwner(ctx) {
    const callerId = ctx.clientIdentity.getID();
    const mspId = ctx.clientIdentity.getMSPID();

    // 只允许 Org1MSP 和 Org2MSP 的成员查询
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error("Only Org1 and Org2 members are allowed to query assets");
    }

    // 使用部分复合键查询所有使用者为 callerId 的资产
    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "usageOwner~assetID",
      [callerId]
    );

    const results = [];
    while (true) {
      const res = await iterator.next();
      if (res.value && res.value.value.toString("utf8") !== "") {
        const key = res.value.key;
        const splitKey = ctx.stub.splitCompositeKey(key);
        const assetID = splitKey.attributes[1];

        // 从账本读取资产信息
        const assetJSON = await ctx.stub.getState(assetID);
        if (assetJSON && assetJSON.length > 0) {
          results.push(JSON.parse(assetJSON.toString()));
        }
      }
      if (res.done) break;
    }

    return JSON.stringify(results);
  }

  /**
   * 添加使用权，权限限制: 只有 Org1 和 Org2 的成员能够添加
   *
   * @param {*} ctx
   * @param {*} assetID
   * @returns
   */
  async AddUsageOwner(ctx, assetID) {
    const callerId = ctx.clientIdentity.getID();
    const mspId = ctx.clientIdentity.getMSPID();

    // 仅允许 Org1MSP 和 Org2MSP 的成员添加使用权
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error(
        "Only Org1 and Org2 members are allowed to add usage rights"
      );
    }

    // 从账本获取资产数据
    const assetBytes = await ctx.stub.getState(assetID);
    if (!assetBytes || assetBytes.length === 0) {
      throw new Error(`Asset ${assetID} does not exist in the ledger`);
    }

    const asset = JSON.parse(assetBytes.toString());

    // 检查是否已经有使用权
    if (!asset.usageOwner.includes(callerId)) {
      asset.usageOwner.push(callerId);

      // 创建使用权复合键
      const usageOwnerCompositeKey = ctx.stub.createCompositeKey(
        "usageOwner~assetID",
        [callerId, assetID]
      );

      // 将使用权信息写入状态数据库
      await ctx.stub.putState(usageOwnerCompositeKey, Buffer.from("\u0000"));
    } else {
      throw new Error(`Caller ${callerId} already has usage permission`);
    }

    // 更新资产数据并存储回账本
    await ctx.stub.putState(assetID, Buffer.from(JSON.stringify(asset)));

    // 记录添加使用权操作到公共日志
    const txId = ctx.stub.getTxID();
    const txTimestamp = ctx.stub.getTxTimestamp();
    const timestamp = new Date(txTimestamp.seconds.low * 1000).toISOString();
    const operationRecord = {
      operationType: "AddUsage",
      txId: txId,
      timestamp: timestamp,
      isDelete: false,
      details: `Usage owner ${callerId} added to asset ${assetID}`,
    };
    const logCompositeKey = ctx.stub.createCompositeKey(
      "operationLog~assetID~txId",
      [assetID, txId]
    );
    await ctx.stub.putState(
      logCompositeKey,
      Buffer.from(JSON.stringify(operationRecord))
    );

    return JSON.stringify(asset);
  }

  /**
   * 查询包含使用权的资产，权限限制: 只有 Org1 和 Org2 的成员能够查询
   *
   * @param {*} ctx
   * @param {*} assetID
   * @returns
   */
  async HasUsagePermission(ctx, assetID) {
    const callerId = ctx.clientIdentity.getID();
    const mspId = ctx.clientIdentity.getMSPID();

    // 只允许 Org1MSP 和 Org2MSP 的成员查询使用权
    if (mspId !== "Org1MSP" && mspId !== "Org2MSP") {
      throw new Error(
        "Only Org1 and Org2 members are allowed to check usage permission"
      );
    }

    // 从账本读取资产信息
    const assetBytes = await ctx.stub.getState(assetID);
    if (!assetBytes || assetBytes.length === 0) {
      throw new Error(`Asset ${assetID} does not exist in the ledger`);
    }

    const asset = JSON.parse(assetBytes.toString());

    // 检查调用者是否有使用权
    return asset.usageOwner.includes(callerId);
  }

  /**
   * 获取交易的日志信息，权限限制: 只有 Org3MSP 的成员才能查询
   * @param {*} ctx
   * @param {*} assetID
   * @returns
   */
  async GetAssetHistory(ctx, assetID) {
    const mspId = ctx.clientIdentity.getMSPID();
    if (mspId !== "Org3MSP") {
      throw new Error("只有监管方能够进行 ");
    }

    // 在查询历史记录前，检查资产是否存在
    const assetBytes = await ctx.stub.getState(assetID);
    if (!assetBytes || assetBytes.length === 0) {
      throw new Error(`Asset ${assetID} does not exist in the ledger`);
    }

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "operationLog~assetID~txId",
      [assetID]
    );

    const history = [];
    while (true) {
      const res = await iterator.next();
      if (res.value) {
        const recordStr = res.value.value.toString("utf8");
        try {
          const record = JSON.parse(recordStr);
          history.push({
            txId: record.txId,
            timestamp: record.timestamp,
            isDelete: record.isDelete,
            operationType: record.operationType,
            details: record.details,
          });
        } catch (err) {
          console.log(err);
        }
      }
      if (res.done) break;
    }
    // 可选：按timestamp排序
    history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    return JSON.stringify(history);
  }

  /**
   * 获取调用者的身份ID
   *
   * @param {*} ctx
   * @returns
   */
  async GetCallerId(ctx) {
    const callerId = ctx.clientIdentity.getID();
    return callerId;
  }

  /**
   * 查询报告相关逻辑
   * 获取一个资产的所有相关报告
   */
  /**
   * 根据资产ID获取所有相关报告，权限限制: 只有 Org3MSP 的成员才能查询
   *
   * @param {*} ctx
   * @param {*} assetID
   * @returns
   */
  async GetReportsByAssetID(ctx, assetID) {
    const mspId = ctx.clientIdentity.getMSPID();
    // 如果确实只允许 Org3 查询，保留这行；不需要的话删掉这段校验
    if (mspId !== "Org3MSP") {
      throw new Error("只有 Org3MSP 成员可以查询报告");
    }

    // 在查询报告前，检查资产是否存在
    const assetBytes = await ctx.stub.getState(assetID);
    if (!assetBytes || assetBytes.length === 0) {
      throw new Error(`Asset ${assetID} does not exist in the ledger`);
    }

    const iterator = await ctx.stub.getStateByPartialCompositeKey(
      "asset~reportID",
      [assetID]
    );

    const allReports = [];
    try {
      while (true) {
        const res = await iterator.next();
        if (res.value) {
          const { attributes } = ctx.stub.splitCompositeKey(res.value.key);
          const reportID = attributes[1];

          const buf = await ctx.stub.getState(reportID);
          if (buf && buf.length) {
            const rpt = JSON.parse(buf.toString("utf8"));
            if (rpt.assetID === assetID) allReports.push(rpt);
          }
        }
        if (res.done) break;
      }
    } finally {
      if (iterator.close) await iterator.close();
    }

    return JSON.stringify(allReports);
  }

  /**
   * 查看链码基本信息与版本
   * 可由任意 MSP 调用，用于链码自检与说明
   *
   * @param {*} ctx
   * @returns {string}
   */
  async help(ctx) {
    const mspId = ctx.clientIdentity.getMSPID();
    const callerId = ctx.clientIdentity.getID();

    const info = {
      chaincodeName: "RSDataContract",
      version: "5.0.0",
      description: "RSDataContract 提供遥感资产管理、报告上链与审计功能。",
      organization: "Fabric Multi-Org Network (Org1 / Org2 / Org3)",
      availableFunctions: [
        "CreateRsdataAsset(ctx, assetID, ownerName, fileHash)",
        "ReadAsset(ctx, assetID)",
        "TransferAsset(ctx, assetID, newOwnerId, newOwnerName)",
        "AddUsageOwner(ctx, assetID)",
        "HasUsagePermission(ctx, assetID)",
        "QueryAssetsByOwner(ctx)",
        "QueryAssetsByStatus(ctx, status)",
        "QueryAssetsByUsageOwner(ctx)",
        "GetAllAssets(ctx)",
        "CreateReport(ctx, reportType, reportID, reportContent, assetID, submitterCallerId)",
        "GetReportsByAssetID(ctx, assetID)",
        "GetAssetHistory(ctx, assetID)",
        "GetCallerId(ctx)",
        "help(ctx)",
      ],
      permissionPolicy: {
        Org1MSP: [
          "CreateRsdataAsset",
          "ReadAsset",
          "TransferAsset",
          "AddUsageOwner",
          "QueryAssetsByOwner",
          "QueryAssetsByStatus",
          "QueryAssetsByUsageOwner",
          "GetAllAssets",
        ],
        Org2MSP: [
          "ReadAsset",
          "AddUsageOwner",
          "QueryAssetsByOwner",
          "QueryAssetsByStatus",
          "QueryAssetsByUsageOwner",
          "GetAllAssets",
        ],
        Org3MSP: ["CreateReport", "GetReportsByAssetID", "GetAssetHistory"],
      },
      currentCaller: {
        mspId,
        callerId,
      },
      sequence: "8",
      lastUpdated: "2025-10-16",
      content: "大更新,将私有数据集删除,改为了公共数据集,通过权限来控制访问",
    };

    return JSON.stringify(info, null, 2);
  }
}

module.exports = RSDataContract;
