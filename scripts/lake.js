const axios = require("axios");

// ============== 配置区域 ==============
const apiUrl = "http://localhost:5000/org1/chain/lake"; // 湖泊数据上链接口

// 请替换为最新的有效 token（登录后获取）
const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ049ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzM1NzAxOSwiZXhwIjoxNzYzNDQzNDE5fQ.hduR4moJn_RKcJaiy45keoMhhvjfI06euCJYQ9xUfV0";

const userId = "adachiO1"; // 必须和登录用户一致
const institution = "org1"; // 固定为 org1（权限控制）

// ============== 湖泊数据批量示例 ==============
const lakeDataRaw = [
  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-14T19:32:33Z",
    waterQuality: "Clear",
    temperature: 18.5,
    depth: 5.2,
    pollutantLevel: "Low",
    waterLevel: 9.8,
    latitude: 29.826,
    longitude: 106.398,
  },

  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-15T01:32:33Z",
    waterQuality: "Clear",
    temperature: 19.2,
    depth: 5.2,
    pollutantLevel: "Low",
    waterLevel: 9.7,
    latitude: 29.826,
    longitude: 106.398,
  },

  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-15T07:32:33Z",
    waterQuality: "Slightly Polluted",
    temperature: 20.1,
    depth: 5.2,
    pollutantLevel: "Medium",
    waterLevel: 9.6,
    latitude: 29.826,
    longitude: 106.398,
  },

  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-15T13:32:33Z",
    waterQuality: "Slightly Polluted",
    temperature: 21.3,
    depth: 5.2,
    pollutantLevel: "Medium",
    waterLevel: 9.5,
    latitude: 29.826,
    longitude: 106.398,
  },

  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-15T19:32:33Z",
    waterQuality: "Clear",
    temperature: 19.8,
    depth: 5.2,
    pollutantLevel: "Low",
    waterLevel: 9.7,
    latitude: 29.826,
    longitude: 106.398,
  },

  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-16T01:32:33Z",
    waterQuality: "Clear",
    temperature: 18.9,
    depth: 5.2,
    pollutantLevel: "Low",
    waterLevel: 9.8,
    latitude: 29.826,
    longitude: 106.398,
  },

  {
    lakeId: "L003",
    name: "Dai Lake",
    eventTime: "2025-11-16T07:32:33Z",
    waterQuality: "Clear",
    temperature: 18.3,
    depth: 5.2,
    pollutantLevel: "Low",
    waterLevel: 9.9,
    latitude: 29.826,
    longitude: 106.398,
  },
];

const lakeDataWithUserInfo = lakeDataRaw.map((item) => ({
  ...item,
  userId,
  institution,
}));

console.log(
  "准备上链的湖泊数据：",
  JSON.stringify(lakeDataWithUserInfo, null, 2)
);

// ============== Axios 配置 ==============
const config = {
  headers: {
    "Content-Type": "application/json",
    "authorization": `Bearer ${token}`, // 注意这里是完整 Bearer 前缀也可以，但你的后端接受这种格式
  },
  timeout: 10000, // 10秒超时
};

// ============== 批量创建湖泊数据 ==============
async function createLakeRecords() {
  console.log(`\n开始批量提交 ${lakeDataWithUserInfo.length} 条湖泊数据...\n`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < lakeDataWithUserInfo.length; i++) {
    const data = lakeDataWithUserInfo[i];
    try {
      const response = await axios.post(apiUrl, data, config);

      if (response.data.success) {
        successCount++;
        console.log(
          `上链成功 [${i + 1}/${lakeDataWithUserInfo.length}] ` +
            `${data.lakeId} - ${data.name} - ${data.eventTime}`
        );
      } else {
        failCount++;
        console.log(
          `上链失败 [${i + 1}] ${data.lakeId} - ${data.eventTime} | 原因: ${
            response.data.message || "未知"
          }`
        );
      }
    } catch (error) {
      failCount++;
      if (error.response) {
        // 服务器返回错误状态码
        console.log(
          `请求失败 [${i + 1}] ${data.lakeId} - ${data.eventTime} | ` +
            `状态码: ${error.response.status} | 消息: ${
              error.response.data?.message ||
              error.response.data ||
              "无详细错误"
            }`
        );
      } else if (error.request) {
        console.log(`无响应 [${i + 1}] ${data.lakeId} - 网络或服务不可达`);
      } else {
        console.log(`请求配置错误 [${i + 1}]: ${error.message}`);
      }
    }

    // 可选：避免触发限流，加一点延迟
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  console.log("\n============== 批量提交完成 ==============");
  console.log(`成功: ${successCount} 条`);
  console.log(`失败: ${failCount} 条`);
  console.log("==========================================\n");
}

// ============== 执行 ==============
createLakeRecords().catch((err) => {
  console.error("脚本执行异常:", err);
});
