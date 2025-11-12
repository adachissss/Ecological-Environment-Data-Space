// db.js
const mysql = require("mysql2/promise");

// 连接数据库
const Pool = mysql.createPool({
  host: "129.28.87.242",
  port: 3306,
  user: "root",
  password: "774895309Aa..",
  database: "Eco_cloud",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

(async () => {
  try {
    const connection = await Pool.getConnection();
    console.log("MySQL 数据库连接成功！");
    connection.release();
  } catch (error) {
    console.error("MySQL 数据库连接失败:", error.message);
  }
})();

// 导出多个连接池
module.exports = {
  Pool,
};
