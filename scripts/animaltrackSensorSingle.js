const axios = require("axios");

const apiUrl = "http://localhost:5000/org1/chain/animal-track"; 
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ049ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzM1NzAxOSwiZXhwIjoxNzYzNDQzNDE5fQ.hduR4moJn_RKcJaiy45keoMhhvjfI06euCJYQ9xUfV0";

const animalTrackData = {
  animalId: "A003",
  eventTime: "2025-06-01T14:00:00Z",
  latitude: 29.8087,
  longitude: 106.3763,
  userId:"adachiO1",
  institution:"org1"
};

const config = {
  headers: {
    "Content-Type": "application/json",
    'Authorization': `${token}`
  },
};

// 调用 API 函数
async function createAnimalTrack() {
  try {
    const response = await axios.post(apiUrl, animalTrackData, config);

    // 成功响应处理
    if (response.data.success) {
      console.log("动物轨迹上链成功:", response.data);
    } else {
      console.log("创建失败:", response.data.message);
    }
  } catch (error) {
    console.error("调用 API 失败:", error.message);
  }
}

// 调用创建动物轨迹的函数
createAnimalTrack();
