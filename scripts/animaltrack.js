const axios = require("axios");

const apiUrl = "http://localhost:5000/org1/chain/animal-track";

const token ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ049ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzYxODQ3OSwiZXhwIjoxNzYzNzA0ODc5fQ.ImgIZ8Wxqdj50SWaGbYhLQmg9iWI77BvYILDA8vUTvs";
const animalTrackData = [
  
];

const userId = "adachiO1";
const institution = "org1";

const animalTrackDataWithUserInfo = animalTrackData.map((data) => ({
  ...data,
  userId,
  institution,
}));
console.log("", animalTrackDataWithUserInfo);

const config = {
  headers: {
    "Content-Type": "application/json",
    "authorization": `Bearer ${token}`,
  },
};

// 批量创建动物轨迹
async function createAnimalTracks() {
  try {
    for (let i = 0; i < animalTrackDataWithUserInfo.length; i++) {
      const response = await axios.post(
        apiUrl,
        animalTrackDataWithUserInfo[i],
        config
      );

      // 成功响应处理
      if (response.data.success) {
        console.log(
          `动物轨迹上链成功: ${animalTrackDataWithUserInfo[i].animalId} - ${animalTrackDataWithUserInfo[i].eventTime}`
        );
      } else {
        console.log(`创建失败: ${response.data.message}`);
      }
    }
  } catch (error) {
    console.error("调用 API 失败:", error.message);
  }
}

// 调用创建多个动物轨迹的函数
createAnimalTracks();
