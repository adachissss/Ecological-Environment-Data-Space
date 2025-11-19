const axios = require("axios");

const apiUrl = "http://localhost:5000/org1/chain/animal-track";
//替换为实际的token,无法使用时,再次登录修改
const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ049ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzUzNjk0NywiZXhwIjoxNzYzNjIzMzQ3fQ.zrl-BuGzVhctwm_3KoZB5JWVkSCagkjHtC_EhBEY4WE";

const animalTrackData = [
  {
    animalId: "C002",
    eventTime: "2025-11-15T05:30:00Z",
    latitude: 29.8325,
    longitude: 106.3752,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T06:45:00Z",
    latitude: 29.8328,
    longitude: 106.3749,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T07:50:00Z",
    latitude: 29.8331,
    longitude: 106.3746,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T08:55:00Z",
    latitude: 29.8334,
    longitude: 106.3743,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T10:10:00Z",
    latitude: 29.8337,
    longitude: 106.374,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T11:25:00Z",
    latitude: 29.834,
    longitude: 106.3737,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T12:40:00Z",
    latitude: 29.8343,
    longitude: 106.3734,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T13:55:00Z",
    latitude: 29.8346,
    longitude: 106.3731,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T15:10:00Z",
    latitude: 29.8349,
    longitude: 106.3728,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T16:25:00Z",
    latitude: 29.8352,
    longitude: 106.3725,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T17:40:00Z",
    latitude: 29.8355,
    longitude: 106.3722,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T18:55:00Z",
    latitude: 29.8358,
    longitude: 106.3719,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T20:10:00Z",
    latitude: 29.8361,
    longitude: 106.3716,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T21:25:00Z",
    latitude: 29.8364,
    longitude: 106.3713,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-15T22:40:00Z",
    latitude: 29.8367,
    longitude: 106.371,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T05:35:00Z",
    latitude: 29.837,
    longitude: 106.3707,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T06:50:00Z",
    latitude: 29.8373,
    longitude: 106.3704,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T08:05:00Z",
    latitude: 29.8376,
    longitude: 106.3701,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T09:20:00Z",
    latitude: 29.8379,
    longitude: 106.3698,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T10:35:00Z",
    latitude: 29.8382,
    longitude: 106.3695,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T11:50:00Z",
    latitude: 29.8385,
    longitude: 106.3692,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T13:05:00Z",
    latitude: 29.8388,
    longitude: 106.3689,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T14:20:00Z",
    latitude: 29.8391,
    longitude: 106.3686,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T15:35:00Z",
    latitude: 29.8394,
    longitude: 106.3683,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T16:50:00Z",
    latitude: 29.8397,
    longitude: 106.368,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T18:05:00Z",
    latitude: 29.84,
    longitude: 106.3677,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T19:20:00Z",
    latitude: 29.8403,
    longitude: 106.3674,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T20:35:00Z",
    latitude: 29.8406,
    longitude: 106.3671,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-16T21:50:00Z",
    latitude: 29.8409,
    longitude: 106.3668,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T05:40:00Z",
    latitude: 29.8412,
    longitude: 106.3665,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T06:55:00Z",
    latitude: 29.8415,
    longitude: 106.3662,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T08:10:00Z",
    latitude: 29.8418,
    longitude: 106.3659,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T09:25:00Z",
    latitude: 29.8421,
    longitude: 106.3656,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T10:40:00Z",
    latitude: 29.8424,
    longitude: 106.3653,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T11:55:00Z",
    latitude: 29.8427,
    longitude: 106.365,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T13:10:00Z",
    latitude: 29.843,
    longitude: 106.3647,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T14:25:00Z",
    latitude: 29.8433,
    longitude: 106.3644,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T15:40:00Z",
    latitude: 29.8436,
    longitude: 106.3641,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T16:55:00Z",
    latitude: 29.8439,
    longitude: 106.3638,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T18:10:00Z",
    latitude: 29.8442,
    longitude: 106.3635,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T19:25:00Z",
    latitude: 29.8445,
    longitude: 106.3632,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T20:40:00Z",
    latitude: 29.8448,
    longitude: 106.3629,
  },

  {
    animalId: "C002",
    eventTime: "2025-11-17T21:55:00Z",
    latitude: 29.8451,
    longitude: 106.3626,
  },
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
    Authorization: `${token}`,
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
