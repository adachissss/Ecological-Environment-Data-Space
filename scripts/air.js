const axios = require("axios");

const apiUrl = "http://localhost:5000/org1/chain/air-quality";

const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ049ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzYxODQ3OSwiZXhwIjoxNzYzNzA0ODc5fQ.ImgIZ8Wxqdj50SWaGbYhLQmg9iWI77BvYILDA8vUTvs";
const airData = [
  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-14T19:32:33Z",
    pm25: 15,
    pm10: 25,
    co2: 420,
    temperature: 18,
    humidity: 78,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-14T20:32:33Z",
    pm25: 18,
    pm10: 28,
    co2: 425,
    temperature: 19,
    humidity: 75,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-14T21:32:33Z",
    pm25: 22,
    pm10: 32,
    co2: 430,
    temperature: 20,
    humidity: 72,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-14T22:32:33Z",
    pm25: 25,
    pm10: 35,
    co2: 435,
    temperature: 22,
    humidity: 68,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-14T23:32:33Z",
    pm25: 20,
    pm10: 30,
    co2: 428,
    temperature: 21,
    humidity: 70,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T00:32:33Z",
    pm25: 17,
    pm10: 26,
    co2: 422,
    temperature: 19,
    humidity: 76,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T01:32:33Z",
    pm25: 14,
    pm10: 22,
    co2: 418,
    temperature: 17,
    humidity: 80,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T02:32:33Z",
    pm25: 12,
    pm10: 20,
    co2: 415,
    temperature: 16,
    humidity: 82,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T03:32:33Z",
    pm25: 16,
    pm10: 24,
    co2: 420,
    temperature: 18,
    humidity: 78,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T04:32:33Z",
    pm25: 19,
    pm10: 29,
    co2: 425,
    temperature: 20,
    humidity: 74,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T05:32:33Z",
    pm25: 23,
    pm10: 33,
    co2: 432,
    temperature: 21,
    humidity: 71,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T06:32:33Z",
    pm25: 26,
    pm10: 36,
    co2: 438,
    temperature: 23,
    humidity: 67,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T07:32:33Z",
    pm25: 21,
    pm10: 31,
    co2: 430,
    temperature: 22,
    humidity: 69,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T08:32:33Z",
    pm25: 18,
    pm10: 27,
    co2: 424,
    temperature: 20,
    humidity: 75,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T09:32:33Z",
    pm25: 15,
    pm10: 23,
    co2: 419,
    temperature: 18,
    humidity: 79,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T10:32:33Z",
    pm25: 13,
    pm10: 21,
    co2: 416,
    temperature: 17,
    humidity: 81,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",

    eventTime: "2025-11-15T11:32:33Z",
    pm25: 17,
    pm10: 25,
    co2: 421,
    temperature: 19,
    humidity: 77,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-15T12:32:33Z",
    pm25: 20,
    pm10: 30,
    co2: 426,
    temperature: 21,
    humidity: 73,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-15T13:32:33Z",
    pm25: 24,
    pm10: 34,
    co2: 433,
    temperature: 22,
    humidity: 70,
    status: "normal",
  },

  {
    stationId: "CQ-JYS-001",
    eventTime: "2025-11-15T14:32:33Z",
    pm25: 27,
    pm10: 37,
    co2: 440,
    temperature: 24,
    humidity: 66,
    status: "normal",
  },
];

const userId = "adachiO1";
const institution = "org1";

const airDataWithUserInfo = airData.map((data) => ({
  ...data,
  userId,
  institution,
}));

const config = {
  headers: {
    "Content-Type": "application/json",
    authorization: `Bearer ${token}`,
  },
};

// 批量创建空气质量信息
async function createAirDatas() {
  try {
    for (let i = 0; i < airDataWithUserInfo.length; i++) {
      const response = await axios.post(apiUrl, airDataWithUserInfo[i], config);

      if (response.data.success) {
        console.log(
          `空气基站信息上链成功: ${airDataWithUserInfo[i].stationId} - ${airDataWithUserInfo[i].eventTime}`
        );
      } else {
        console.log(`创建失败: ${response.data.message}`);
      }
    }
  } catch (error) {
    console.error("调用 API 失败:", error.message);
  }
}

createAirDatas();
