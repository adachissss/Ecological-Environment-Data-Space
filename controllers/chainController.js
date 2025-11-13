const { connectToNetwork } = require("../gateway");
const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");

/**
 * 上传动物轨迹到区块链
 */
async function uploadAnimalTrackToChain(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    const { id } = req.body; // MySQL中的主键ID
    if (!id) {
      return res.status(400).json({ success: false, message: "缺少资产ID" });
    }

    // 1. 从MySQL查询资产数据
    const [rows] = await Pool.execute(
      "SELECT * FROM animal_assets WHERE id = ? AND owner = ? AND audit_status = 1",
      [id, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "未找到该资产或资产未通过审核" 
      });
    }

    const asset = rows[0];

    // 2. 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 3. 调用链码CreateAnimalTrackAsset
    const result = await contract.submitTransaction(
      "CreateAnimalTrackAsset",
      asset.animal_id,
      asset.latitude.toString(),
      asset.longitude.toString()
    );

    const chainAsset = JSON.parse(result.toString());

    // 4. 更新MySQL中的tx_id字段
    await Pool.execute(
      "UPDATE animal_assets SET tx_id = ? WHERE id = ?",
      [chainAsset.txID, id]
    );

    return res.json({
      success: true,
      message: "上链成功",
      data: {
        assetID: chainAsset.assetID,
        txID: chainAsset.txID,
      },
    });
  } catch (error) {
    console.error("上链失败:", error);
    return res.status(500).json({
      success: false,
      message: "上链失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

/**
 * 上传湖泊数据到区块链
 */
async function uploadLakeToChain(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ success: false, message: "缺少资产ID" });
    }

    // 1. 从MySQL查询
    const [rows] = await Pool.execute(
      "SELECT * FROM lake_assets WHERE id = ? AND owner = ? AND audit_status = 1",
      [id, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "未找到该资产或资产未通过审核" 
      });
    }

    const asset = rows[0];

    // 2. 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 3. 调用链码CreateLakeAsset
    const result = await contract.submitTransaction(
      "CreateLakeAsset",
      asset.lake_id,
      asset.name,
      asset.water_quality,
      asset.temperature.toString(),
      asset.depth.toString(),
      asset.pollutant_level.toString(),
      asset.water_level.toString(),
      asset.latitude.toString(),
      asset.longitude.toString()
    );

    const chainAsset = JSON.parse(result.toString());

    // 4. 更新MySQL
    await Pool.execute(
      "UPDATE lake_assets SET tx_id = ? WHERE id = ?",
      [chainAsset.txID, id]
    );

    return res.json({
      success: true,
      message: "上链成功",
      data: {
        assetID: chainAsset.assetID,
        txID: chainAsset.txID,
      },
    });
  } catch (error) {
    console.error("上链失败:", error);
    return res.status(500).json({
      success: false,
      message: "上链失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

/**
 * 上传空气质量数据到区块链
 */
async function uploadAirQualityToChain(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ success: false, message: "缺少资产ID" });
    }

    // 1. 从MySQL查询
    const [rows] = await Pool.execute(
      "SELECT * FROM air_quality_assets WHERE id = ? AND owner = ? AND audit_status = 1",
      [id, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "未找到该资产或资产未通过审核" 
      });
    }

    const asset = rows[0];

    // 2. 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 3. 调用链码CreateAirQualityAsset
    const result = await contract.submitTransaction(
      "CreateAirQualityAsset",
      asset.station_id,
      asset.latitude.toString(),
      asset.longitude.toString(),
      asset.pm25.toString(),
      asset.pm10.toString(),
      asset.co2.toString(),
      asset.temperature.toString(),
      asset.humidity.toString()
    );

    const chainAsset = JSON.parse(result.toString());

    // 4. 更新MySQL
    await Pool.execute(
      "UPDATE air_quality_assets SET tx_id = ? WHERE id = ?",
      [chainAsset.txID, id]
    );

    return res.json({
      success: true,
      message: "上链成功",
      data: {
        assetID: chainAsset.assetID,
        txID: chainAsset.txID,
      },
    });
  } catch (error) {
    console.error("上链失败:", error);
    return res.status(500).json({
      success: false,
      message: "上链失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

/**
 * 上传植物数据到区块链
 */
async function uploadPlantToChain(req, res) {
  let gateway;
  try {
    const user = jwtUtil.parseUserFromToken(req);
    if (!user) {
      return res.status(401).json({ success: false, message: "未授权" });
    }

    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ success: false, message: "缺少资产ID" });
    }

    // 1. 从MySQL查询
    const [rows] = await Pool.execute(
      "SELECT * FROM plant_assets WHERE id = ? AND owner = ? AND audit_status = 1",
      [id, user.callerId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "未找到该资产或资产未通过审核" 
      });
    }

    const asset = rows[0];

    // 2. 连接到Fabric网络
    const { contract, gateway: gw } = await connectToNetwork(user.userId, user.institution);
    gateway = gw;

    // 3. 调用链码CreatePlantAsset
    const result = await contract.submitTransaction(
      "CreatePlantAsset",
      asset.plant_id,
      asset.species,
      asset.growth_status,
      asset.latitude.toString(),
      asset.longitude.toString(),
      asset.growth_stage,
      JSON.stringify(asset.environment_conditions || {})
    );

    const chainAsset = JSON.parse(result.toString());

    // 4. 更新MySQL
    await Pool.execute(
      "UPDATE plant_assets SET tx_id = ? WHERE id = ?",
      [chainAsset.txID, id]
    );

    return res.json({
      success: true,
      message: "上链成功",
      data: {
        assetID: chainAsset.assetID,
        txID: chainAsset.txID,
      },
    });
  } catch (error) {
    console.error("上链失败:", error);
    return res.status(500).json({
      success: false,
      message: "上链失败: " + error.message,
    });
  } finally {
    if (gateway) {
      gateway.disconnect();
    }
  }
}

module.exports = {
  uploadAnimalTrackToChain,
  uploadLakeToChain,
  uploadAirQualityToChain,
  uploadPlantToChain,
};
