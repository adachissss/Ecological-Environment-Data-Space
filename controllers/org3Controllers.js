const { Pool } = require("../db"); // 引入数据库连接池
const {
  getHistryAnimalTrack,
  getHistryPlant,
  getHistryLake,
  getHistryAirQuality,
} = require("./chainController");
const jwtUtil = require("../Utils/jwtController");
const { getMyPermissions } = require("./org2Controllers");
const e = require("express");
module.exports = {
  /** 获取 Animal 表 */
  async getAllAnimalRecords(req, res) {
    try {
      const connection = await Pool.getConnection();
      const [rows] = await connection.query("SELECT * FROM Animal");
      connection.release();

      res.json({
        ok: true,
        message: "获取动物记录成功",
        data: rows,
      });
    } catch (error) {
      console.error("Error fetching animal records:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching animal records",
        data: [],
      });
    }
  },

  /** 获取 Lake 表 */
  async getAllLakeRecords(req, res) {
    try {
      const connection = await Pool.getConnection();
      const [rows] = await connection.query("SELECT * FROM Lake");
      connection.release();

      res.json({
        ok: true,
        message: "获取湖泊记录成功",
        data: rows,
      });
    } catch (error) {
      console.error("Error fetching lake records:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching lake records",
        data: [],
      });
    }
  },

  /** 获取 Plant 表 */
  async getAllPlantRecords(req, res) {
    try {
      const connection = await Pool.getConnection();
      const [rows] = await connection.query("SELECT * FROM Plant");
      connection.release();

      res.json({
        ok: true,
        message: "获取植物记录成功",
        data: rows,
      });
    } catch (error) {
      console.error("Error fetching plant records:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching plant records",
        data: [],
      });
    }
  },

  /** 获取所有表（Animal, Lake, Plant） */
  async getAllRecords(req, res) {
    try {
      // 并行查询更快
      const connection = await Pool.getConnection();
      const [animals] = await connection.query("SELECT * FROM Animal");
      const [lakes] = await connection.query("SELECT * FROM Lake");
      const [plants] = await connection.query("SELECT * FROM Plant");
      const [airs] = await connection.query("SELECT * FROM Air");
      connection.release();

      res.json({
        ok: true,
        message: "获取所有记录成功",
        data: {
          animals,
          lakes,
          plants,
          airs,
        },
      });
    } catch (error) {
      console.error("Error fetching all records:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching all records",
        data: {},
      });
    }
  },

  async getAllWarningRecords(req, res) {
    try {
      const connection = await Pool.getConnection();
      const [rows] = await connection.query(
        "SELECT * FROM EcoWarning ORDER BY event_time DESC"
      );
      connection.release();

      res.json({
        ok: true,
        message: "获取预警记录成功",
        data: rows,
      });
    } catch (error) {
      console.error("Error fetching warning records:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching warning records",
        data: [],
      });
    }
  },

  async getHistryAnimalTrack(req, res) {
    console.log("接收到请求");
    const user = jwtUtil.parseUserFromToken(req);
    let userId = user.userId;
    let institution = user.institution;

    const { assetID, startDate, endDate } = req.body;
    if (!assetID || !startDate || !endDate) {
      return res
        .status(400)
        .json({ ok: false, message: "animalID, startDate, endDate 不能为空" });
    }

    try {
      const animalID = assetID;
      const historyData = await getHistryAnimalTrack(
        animalID,
        startDate,
        endDate,
        userId,
        institution
      );
      res.json({
        ok: true,
        message: "获取动物轨迹历史数据成功",
        data: historyData,
      });
    } catch (error) {
      console.error("Error fetching animal track history:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching animal track history",
        data: [],
      });
    }
  },

  async getHistryPlant(req, res) {
    const user = jwtUtil.parseUserFromToken(req);
    let userId = user.userId;
    let institution = user.institution;

    const { assetID, startDate, endDate } = req.body;

    if (!assetID || !startDate || !endDate) {
      return res
        .status(400)
        .json({ ok: false, message: "plantID, startDate, endDate 不能为空" });
    }

    try {
      const plantID = assetID;
      const historyData = await getHistryPlant(
        plantID,
        startDate,
        endDate,
        userId,
        institution
      );
      res.json({
        ok: true,
        message: "获取植物历史数据成功",
        data: historyData,
      });
    } catch (error) {
      console.error("Error fetching plant history:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching plant history",
        data: [],
      });
    }
  },

  async getHistryLake(req, res) {
    const user = jwtUtil.parseUserFromToken(req);
    let userId = user.userId;
    let institution = user.institution;

    const { assetID, startDate, endDate } = req.body;

    if (!assetID || !startDate || !endDate) {
      return res
        .status(400)
        .json({ ok: false, message: "lakeID, startDate, endDate 不能为空" });
    }

    try {
      const lakeID = assetID;
      const historyData = await getHistryLake(
        lakeID,
        startDate,
        endDate,
        userId,
        institution
      );
      res.json({
        ok: true,
        message: "获取湖泊历史数据成功",
        data: historyData,
      });
    } catch (error) {
      console.error("Error fetching lake history:", error);
      res.status(500).json({
        ok: false,
        message: "Error fetching lake history",
        data: [],
      });
    }
  },

    /** 获取空气质量历史数据（时间范围） */
  async getHistryAir(req, res) {
    const user = jwtUtil.parseUserFromToken(req);
    const userId = user.userId;
    const institution = user.institution;

    const { assetID, startDate, endDate } = req.body;

    // 参数校验（和其他历史接口完全保持一致）
    if (!assetID || !startDate || !endDate) {
      return res
        .status(400)
        .json({ ok: false, message: "assetID, startDate, endDate 不能为空" });
    }

    try {
      // 调用链上已经写好的函数
      const rawResult = await getHistryAirQuality(
        assetID,      
        startDate,
        endDate,
        userId,
        institution
      );

      // chaincode 返回的是 JSON 字符串，需要 parse 一次
      const historyData = typeof rawResult === "string" ? JSON.parse(rawResult) : rawResult;

      res.json({
        ok: true,
        message: "获取空气质量历史数据成功",
        data: historyData,   // 已经是按时间升序的数组
      });
    } catch (error) {
      console.error("Error fetching air quality history:", error);
      res.status(500).json({
        ok: false,
        message: "获取空气质量历史数据失败",
        data: [],
        error: error.message || error.toString(),
      });
    }
  },

  // GET /org3/getPermissions
  async getPermissions(req, res) {
    const connection = await Pool.getConnection();

    try {
      const [rows] = await connection.query("SELECT * FROM permission");

      // 为每条权限记录添加详细信息
      const permissionsWithDetails = [];

      for (const row of rows) {
        // 查询 assetType
        const [assetTypeResult] = await connection.query(
          "SELECT assetType FROM global_ids WHERE id = ?",
          [row.objID]
        );

        if (assetTypeResult.length > 0) {
          const assetType = assetTypeResult[0].assetType;

          // 根据 assetType 查询对应表的详细信息
          let detail = null;

          switch (assetType.toLowerCase()) {
            case "animal":
              [detail] = await connection.query(
                "SELECT * FROM Animal WHERE id = ?",
                [row.objID]
              );
              break;
            case "plant":
              [detail] = await connection.query(
                "SELECT * FROM Plant WHERE id = ?",
                [row.objID]
              );
              break;
            case "lake":
              [detail] = await connection.query(
                "SELECT * FROM Lake WHERE id = ?",
                [row.objID]
              );
              break;
            case "air":
              [detail] = await connection.query(
                "SELECT * FROM Air WHERE id = ?",
                [row.objID]
              );
              break;
          }

          permissionsWithDetails.push({
            ...row,
            assetType: assetType,
            detail: detail ? detail[0] : null,
          });
        } else {
          permissionsWithDetails.push({
            ...row,
            assetType: null,
            detail: null,
          });
        }
      }

      connection.release();
      res.json({
        ok: true,
        message: "获取权限成功",
        data: permissionsWithDetails,
      });
    } catch (error) {
      connection.release();
      console.error("Error:", error);
      res.status(500).json({
        ok: false,
        message: "获取权限失败",
        error: error.message,
      });
    }
  },

  // POST /org3/allowPermission
  async allowPermission(req, res) {
    const { permissionId, objID } = req.body;
    let connection;

    try {
      // 获取数据库连接
      connection = await Pool.getConnection();

      // 执行数据库查询
      await connection.query(
        "UPDATE permission SET permissionStatus = 1 WHERE objID = ? AND permissionId = ?",
        [objID, permissionId] // 正确的参数顺序
      );

      // 释放连接
      connection.release();

      // 返回成功的响应
      res.json({
        ok: true,
        message: "授权成功",
        data: {}, // 可根据需求调整
      });
    } catch (err) {
      // 错误处理
      if (connection) {
        connection.release(); // 确保即使出错也释放连接
      }

      console.error("Error granting permission:", err);
      res.status(500).json({
        ok: false,
        message: "授权失败，系统错误",
      });
    }
  },

  // POST /org3/updatepermissionStatus
  async updatepermissionStatus(req, res) {
    const { permissionId, objID, status } = req.body;
    let connection;
    try {
      // 获取数据库连接
      connection = await Pool.getConnection();

      // 执行数据库查询
      await connection.query(
        "UPDATE permission SET permissionStatus = ? WHERE objID = ? AND permissionId = ?",
        [status, objID, permissionId]
      );
      // 释放连接
      connection.release();
      // 返回成功的响应
      res.json({
        ok: true,
        message: "权限状态更新成功",
        data: {}, // 可根据需求调整
      });
    } catch (err) {
      // 错误处理
      if (connection) {
        connection.release(); // 确保即使出错也释放连接
      }
      console.error("Error updating permission status:", err);
      res.status(500).json({
        ok: false,
        message: "权限状态更新失败，系统错误",
      });
    }
  },
};
