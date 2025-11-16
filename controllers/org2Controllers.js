const { connectToNetwork } = require("../gateway");
const jwtUtil = require("../Utils/jwtController");
const { Pool } = require("../db");

/**
 * 从区块链获取所有资产数据
 * GET /org2/chain-data
 */
async function getChainData(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    // 验证是否为 Org2 成员
    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据接收方(Org2)可访问" });
    }

    // 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    const allAssets = [];

    // 设置查询时间范围（从2020年到现在）
    const startDate = "2020-01-01";
    const endDate = new Date().toISOString().split('T')[0];

    // 1. 从数据库获取所有已上链的动物ID
    const [animalIds] = await Pool.query(
      "SELECT DISTINCT animal_id FROM animal_assets WHERE tx_id IS NOT NULL AND tx_id != ''"
    );
    
    // 2. 从数据库获取所有已上链的湖泊ID
    const [lakeIds] = await Pool.query(
      "SELECT DISTINCT lake_id FROM lake_assets WHERE tx_id IS NOT NULL AND tx_id != ''"
    );
    
    // 3. 从数据库获取所有已上链的空气监测站ID
    const [airIds] = await Pool.query(
      "SELECT DISTINCT station_id FROM air_quality_assets WHERE tx_id IS NOT NULL AND tx_id != ''"
    );
    
    // 4. 从数据库获取所有已上链的植物ID
    const [plantIds] = await Pool.query(
      "SELECT DISTINCT plant_id FROM plant_assets WHERE tx_id IS NOT NULL AND tx_id != ''"
    );

    console.log(`从数据库查询到: ${animalIds.length} 个动物, ${lakeIds.length} 个湖泊, ${airIds.length} 个空气站, ${plantIds.length} 个植物`);

    // 查询所有动物轨迹数据
    for (const { animal_id } of animalIds) {
      try {
        const result = await contract.evaluateTransaction(
          "GetAnimalTrackByDateRange",
          animal_id,
          startDate,
          endDate
        );
        const tracks = JSON.parse(result.toString());
        allAssets.push(...tracks);
      } catch (error) {
        console.error(`查询动物 ${animal_id} 轨迹失败:`, error.message);
      }
    }

    // 查询所有植物历史数据
    for (const { plant_id } of plantIds) {
      try {
        const result = await contract.evaluateTransaction(
          "GetPlantHistory",
          plant_id,
          startDate,
          endDate
        );
        const plants = JSON.parse(result.toString());
        allAssets.push(...plants);
      } catch (error) {
        console.error(`查询植物 ${plant_id} 历史失败:`, error.message);
      }
    }

    // 查询所有湖泊和空气质量的最新数据（因为链码中没有这两个的历史查询方法）
    for (const { lake_id } of lakeIds) {
      try {
        const result = await contract.evaluateTransaction("GetLatestLakeData", lake_id);
        const lake = JSON.parse(result.toString());
        allAssets.push(lake);
      } catch (error) {
        console.error(`查询湖泊 ${lake_id} 最新数据失败:`, error.message);
      }
    }

    for (const { station_id } of airIds) {
      try {
        const result = await contract.evaluateTransaction("GetLatestAirQuality", station_id);
        const air = JSON.parse(result.toString());
        allAssets.push(air);
      } catch (error) {
        console.error(`查询空气站 ${station_id} 最新数据失败:`, error.message);
      }
    }

    console.log(`成功从链上查询到 ${allAssets.length} 条数据`);

    return res.json({
      success: true,
      message: "链上数据获取成功",
      data: allAssets
    });

  } catch (error) {
    console.error("获取链上数据失败:", error);
    return res.status(500).json({
      success: false,
      message: "获取链上数据失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

/**
 * 根据资产ID查询详细信息
 * GET /org2/chain-data/:assetId
 */
async function getAssetById(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据接收方(Org2)可访问" });
    }

    const { assetId } = req.params;
    if (!assetId) {
      return res.status(400).json({ success: false, message: "缺少资产ID" });
    }

    // 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 查询指定资产
    const result = await contract.evaluateTransaction("ReadAsset", assetId);
    const asset = JSON.parse(result.toString());

    return res.json({
      success: true,
      data: asset,
    });

  } catch (error) {
    console.error("查询资产失败:", error);
    return res.status(500).json({
      success: false,
      message: "查询资产失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

/**
 * 查询动物轨迹历史（按时间范围）
 * GET /org2/animal-tracks/:animalId
 */
async function getAnimalTrackHistory(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据接收方(Org2)可访问" });
    }

    const { animalId } = req.params;
    const { startDate, endDate } = req.query;

    if (!animalId) {
      return res.status(400).json({ success: false, message: "缺少动物ID" });
    }

    // 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 调用链码查询动物轨迹历史
    const result = await contract.evaluateTransaction(
      "GetAnimalTrackByDateRange",
      animalId,
      startDate || "2020-01-01",
      endDate || new Date().toISOString().split('T')[0]
    );

    const tracks = JSON.parse(result.toString());

    return res.json({
      success: true,
      data: tracks,
    });

  } catch (error) {
    console.error("查询动物轨迹历史失败:", error);
    return res.status(500).json({
      success: false,
      message: "查询失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

/**
 * 查询最新的动物位置
 * GET /org2/animal-tracks/:animalId/latest
 */
async function getLatestAnimalTrack(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    if (user.institution !== "org2") {
      return res.status(403).json({ success: false, message: "仅数据接收方(Org2)可访问" });
    }

    const { animalId } = req.params;
    if (!animalId) {
      return res.status(400).json({ success: false, message: "缺少动物ID" });
    }

    // 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 调用链码查询最新位置
    const result = await contract.evaluateTransaction("GetLatestAnimalTrack", animalId);
    const track = JSON.parse(result.toString());

    return res.json({
      success: true,
      data: track,
    });

  } catch (error) {
    console.error("查询最新位置失败:", error);
    return res.status(500).json({
      success: false,
      message: "查询失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

module.exports = {
  getChainData,
  getAssetById,
  getAnimalTrackHistory,
  getLatestAnimalTrack,
};
