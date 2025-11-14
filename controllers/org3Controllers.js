const { Pool } = require("../db");  // 引入数据库连接池
const jwtUtil = require("../Utils/jwtController");  // 引入 JWT 工具（如果需要身份验证）

module.exports = {
  /**
   * 获取 Animal 表中所有记录
   * @returns {Promise<Array>} 返回所有 Animal 表的记录
   */
  async getAllAnimalRecords() {
    try {
      const client = await Pool.connect();  // 获取数据库连接

      const res = await client.query('SELECT * FROM Animal');  // 执行查询
      client.release();  // 释放连接

      return res.rows;  // 返回查询结果（所有 Animal 表的记录）
    } catch (error) {
      console.error("Error fetching animal records:", error);
      throw new Error("Error fetching animal records");
    }
  },

  /**
   * 获取 Lake 表中所有记录
   * @returns {Promise<Array>} 返回所有 Lake 表的记录
   */
  async getAllLakeRecords() {
    try {
      const client = await Pool.connect();  // 获取数据库连接

      const res = await client.query('SELECT * FROM Lake');  // 执行查询
      client.release();  // 释放连接

      return res.rows;  // 返回查询结果（所有 Lake 表的记录）
    } catch (error) {
      console.error("Error fetching lake records:", error);
      throw new Error("Error fetching lake records");
    }
  },

  /**
   * 获取 Plant 表中所有记录
   * @returns {Promise<Array>} 返回所有 Plant 表的记录
   */
  async getAllPlantRecords() {
    try {
      const client = await Pool.connect();  // 获取数据库连接

      const res = await client.query('SELECT * FROM Plant');  // 执行查询
      client.release();  // 释放连接

      return res.rows;  // 返回查询结果（所有 Plant 表的记录）
    } catch (error) {
      console.error("Error fetching plant records:", error);
      throw new Error("Error fetching plant records");
    }
  },

  /**
   * 获取所有表的记录（Animal、Lake、Plant）
   * @returns {Promise<Object>} 返回所有表的记录
   */
  async getAllRecords() {
    try {
      // 获取所有记录
      const animals = await this.getAllAnimalRecords();
      const lakes = await this.getAllLakeRecords();
      const plants = await this.getAllPlantRecords();

      // 返回组合的数据
      return {
        animals,
        lakes,
        plants,
      };
    } catch (error) {
      console.error("Error fetching all records:", error);
      throw new Error("Error fetching all records");
    }
  },
};
