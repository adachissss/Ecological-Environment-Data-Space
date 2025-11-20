const axios = require("axios");

const apiUrl = "http://localhost:5000/org1/chain/plant";
// 替换为实际的token
const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ249ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzM1NzAxOSwiZXhwIjoxNzYzNDQzNDE5fQ.hduR4moJn_RKcJaiy45keoMhhvjfI06euCJYQ9xUfV0";

const plantData = [
  {
    plantId: "P001",
    species: "Ginkgo biloba",
    eventTime: "2025-10-01T19:32:33Z",
    growthStatus: "Healthy",
    growthStage: "Mature",
    latitude: 29.8312,
    longitude: 106.4015,
    environmentConditions: {
      temperature: 22,
      humidity: 65,
    },
  },
  {
    plantId: "P001",
    species: "Ginkgo biloba",
    eventTime: "2025-10-02T20:32:33Z",
    growthStatus: "Healthy",
    growthStage: "Mature",
    latitude: 29.8312,
    longitude: 106.4015,
    environmentConditions: {
      temperature: 23,
      humidity: 66,
    },
  },
  {
    plantId: "P001",
    species: "Ginkgo biloba",
    eventTime: "2024-10-03T21:32:33Z",
    growthStatus: "Healthy",
    growthStage: "Mature",
    latitude: 29.8312,
    longitude: 106.4015,
    environmentConditions: {
      temperature: 21,
      humidity: 64,
    },
  },
  {
    plantId: "P001",
    species: "Ginkgo biloba",
    eventTime: "2025-10-04T22:32:33Z",
    growthStatus: "Healthy",
    growthStage: "Mature",
    latitude: 29.8312,
    longitude: 106.4015,
    environmentConditions: {
      temperature: 22,
      humidity: 65,
    },
  },
];

const userId = "adachiO1";
const institution = "org1";

// 为每条数据附加 userId 和 institution
const plantDataWithUserInfo = plantData.map((data) => ({
  ...data,
  userId,
  institution,
}));

const config = {
  headers: {
    "Content-Type": "application/json",
    "authorization": `Bearer ${token}`,
  },
};

// 批量创建植物元数据
async function createPlantMetadata() {
  try {
    for (let i = 0; i < plantDataWithUserInfo.length; i++) {
      const response = await axios.post(
        apiUrl,
        plantDataWithUserInfo[i],
        config
      );

      // 成功响应处理
      if (response.data.success) {
        console.log(
          `植物元数据创建成功: ${plantDataWithUserInfo[i].plantId} - ${plantDataWithUserInfo[i].species}`
        );
      } else {
        console.log(`创建失败: ${response.data.message}`);
      }
    }
  } catch (error) {
    console.error("调用 API 失败:", error.message);
  }
}

// 调用创建多个植物元数据的函数
createPlantMetadata();
