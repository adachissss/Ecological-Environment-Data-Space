const { Pool } = require("../db");  // 引入数据库连接池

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
      connection.release();

      res.json({
        ok: true,
        message: "获取所有记录成功",
        data: {
          animals,
          lakes,
          plants,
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


  /** 获取 EcoWarning 表 */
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

};
