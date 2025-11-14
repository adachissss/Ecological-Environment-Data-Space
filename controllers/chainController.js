const { connectToNetwork } = require("../gateway");
const { Pool } = require("../db");
const jwtUtil = require("../Utils/jwtController");

/**
 * 上传动物轨迹到区块链
 */
async function uploadAnimalTrackToChain(req, res) {}

/**
 * 上传湖泊数据到区块链
 */
async function uploadLakeToChain(req, res) {}

/**
 * 上传空气质量数据到区块链
 */
async function uploadAirQualityToChain(req, res) {}

/**
 * 上传植物数据到区块链
 */
async function uploadPlantToChain(req, res) {}

/**
 *
 * @param {*} req
 * @param {*} res
 */
async function uploadLargeAsset(req, res) {}

//获取最新的数据

async function getLatestPlant(req, res) {}

async function getLatestLake(req, res) {}

async function getLatestAirQuality(req, res) {}


//获取历史的朔源数据
async function getHistryAnimalTrack(req, res) {}

async function getHistryPlant(req, res) {}

async function getHistryLake(req, res) {}

async function getHistryAirQuality(req, res) {}


//工具函数
async function getCallerId(req, res) {
  
}

module.exports = {
  uploadAnimalTrackToChain,
  uploadLakeToChain,
  uploadAirQualityToChain,
  uploadPlantToChain,
  uploadLargeAsset,
  getHistryAnimalTrack,//动物的完整轨迹
  getLatestPlant,
  getLatestLake,
  getLatestAirQuality,
  getCallerId,
  getHistryPlant,
  getHistryLake,
  getHistryAirQuality,
};
