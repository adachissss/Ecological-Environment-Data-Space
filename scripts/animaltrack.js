const axios = require("axios");

const apiUrl = "http://localhost:5000/org1/chain/animal-track";
//替换为实际的token,无法使用时,再次登录修改
const token =
  "yJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NywidXNlcklkIjoiYWRhY2hpTzEiLCJjYWxsZXJJZCI6Ing1MDk6Oi9PVT1vcmcxL09VPWNsaWVudC9PVT1kZXBhcnRtZW50MS9DTj1hZGFjaGlPMTo6L0M9VVMvU1Q9Tm9ydGggQ2Fyb2xpbmEvTz1IeXBlcmxlZGdlci9PVT1GYWJyaWMvQ049ZmFicmljLWNhLXNlcnZlciIsImluc3RpdHV0aW9uIjoib3JnMSIsImlhdCI6MTc2MzQ2MjY5OCwiZXhwIjoxNzYzNTQ5MDk4fQ.HfDxn1NaK9knUrXpfR0hUJ4nKtDYI9sje00KG3uYpRU";

const animalTrackData = [
  {
    animalId: "C001",
    eventTime: "2025-11-15T05:30:00Z",
    latitude: 29.8325,
    longitude: 106.3752,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T06:45:00Z",
    latitude: 29.8328,
    longitude: 106.3755,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T07:50:00Z",
    latitude: 29.8331,
    longitude: 106.3758,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T08:55:00Z",
    latitude: 29.8334,
    longitude: 106.3761,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T10:10:00Z",
    latitude: 29.8337,
    longitude: 106.3764,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T11:25:00Z",
    latitude: 29.834,
    longitude: 106.3767,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T12:40:00Z",
    latitude: 29.8343,
    longitude: 106.377,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T13:55:00Z",
    latitude: 29.8346,
    longitude: 106.3773,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T15:10:00Z",
    latitude: 29.8349,
    longitude: 106.3776,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T16:25:00Z",
    latitude: 29.8352,
    longitude: 106.3779,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T17:40:00Z",
    latitude: 29.8355,
    longitude: 106.3782,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T18:55:00Z",
    latitude: 29.8358,
    longitude: 106.3785,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T20:10:00Z",
    latitude: 29.8361,
    longitude: 106.3788,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T21:25:00Z",
    latitude: 29.8364,
    longitude: 106.3791,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-15T22:40:00Z",
    latitude: 29.8367,
    longitude: 106.3794,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T05:35:00Z",
    latitude: 29.837,
    longitude: 106.3797,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T06:50:00Z",
    latitude: 29.8373,
    longitude: 106.38,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T08:05:00Z",
    latitude: 29.8376,
    longitude: 106.3803,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T09:20:00Z",
    latitude: 29.8379,
    longitude: 106.3806,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T10:35:00Z",
    latitude: 29.8382,
    longitude: 106.3809,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T11:50:00Z",
    latitude: 29.8385,
    longitude: 106.3812,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T13:05:00Z",
    latitude: 29.8388,
    longitude: 106.3815,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T14:20:00Z",
    latitude: 29.8391,
    longitude: 106.3818,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T15:35:00Z",
    latitude: 29.8394,
    longitude: 106.3821,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T16:50:00Z",
    latitude: 29.8397,
    longitude: 106.3824,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T18:05:00Z",
    latitude: 29.84,
    longitude: 106.3827,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T19:20:00Z",
    latitude: 29.8403,
    longitude: 106.383,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T20:35:00Z",
    latitude: 29.8406,
    longitude: 106.3833,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-16T21:50:00Z",
    latitude: 29.8409,
    longitude: 106.3836,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T05:40:00Z",
    latitude: 29.8412,
    longitude: 106.3839,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T06:55:00Z",
    latitude: 29.8415,
    longitude: 106.3842,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T08:10:00Z",
    latitude: 29.8418,
    longitude: 106.3845,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T09:25:00Z",
    latitude: 29.8421,
    longitude: 106.3848,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T10:40:00Z",
    latitude: 29.8424,
    longitude: 106.3851,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T11:55:00Z",
    latitude: 29.8427,
    longitude: 106.3854,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T13:10:00Z",
    latitude: 29.843,
    longitude: 106.3857,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T14:25:00Z",
    latitude: 29.8433,
    longitude: 106.386,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T15:40:00Z",
    latitude: 29.8436,
    longitude: 106.3863,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T16:55:00Z",
    latitude: 29.8439,
    longitude: 106.3866,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T18:10:00Z",
    latitude: 29.8442,
    longitude: 106.3869,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T19:25:00Z",
    latitude: 29.8445,
    longitude: 106.3872,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T20:40:00Z",
    latitude: 29.8448,
    longitude: 106.3875,
  },

  {
    animalId: "C001",
    eventTime: "2025-11-17T21:55:00Z",
    latitude: 29.8451,
    longitude: 106.3878,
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
