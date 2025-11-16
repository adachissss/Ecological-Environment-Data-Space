const jwtUtil = require("../Utils/jwtController");
const bcrypt = require("bcryptjs");
const { Pool } = require("../db");
const fs = require("fs");
const path = require("path");
const { Wallets } = require("fabric-network");

const {
  connectToNetwork,
  registerUserOrg1,
  registerUserOrg2,
  registerUserOrg3,
} = require("../gateway");

// JWT 秘钥
const SECRET_KEY = "123213123121231";

/**
 * 登录路由
 *
 * @param {*} req - body: {userId, password}
 * @param {*} res - res : {message, token}
 * @returns
 */
const login = async (req, res) => {
  // console.log("###### 登录路由访问 ######");
  const { userId, password } = req.body;

  if (!userId || !password) {
    return res.status(400).json({ message: "用户名和密码不能为空" });
  }

  try {
    const [rows] = await Pool.query(
      "SELECT id, userId, password, callerId, institution FROM users WHERE userId = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "用户不存在" });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "密码错误" });
    }

    // console.log(user);
    const token = jwtUtil.generateToken({
      id: user.id,
      userId: user.userId,
      callerId: user.callerId,
      institution: user.institution,
    });

    // console.log(`用户登录成功：${userId}`);
    res.json({ message: "登录成功", token, institution: user.institution ,userId:userId});
  } catch (error) {
    console.error("登录失败:", error);
    res.status(500).json({ message: "服务器错误" });
  }
};

/** 注册路由
 *
 * @param {*} req - body: {userId, password, institution}
 * @param {*} res - res : {message}
 * @returns
 * */
const register = async (req, res) => {
  // console.log("###### 注册路由访问 ######");
  const { userId, password, institution } = req.body; // institution = org1/org2/org3

  if (!userId || !password || !institution) {
    return res.status(400).json({ message: "用户名、密码和机构不能为空" });
  }

  try {
    const [rows] = await Pool.query(
      "SELECT userId FROM users WHERE userId = ?",
      [userId]
    );
    if (rows.length > 0) {
      return res.status(409).json({ message: "用户名已存在" });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const ccpPath = path.join(__dirname, `../fabric/connection-profile/connection-${institution}.json`);
    console.log("ccp:"+ccpPath);
    const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));
    const wallet = await Wallets.newFileSystemWallet(
      path.join(__dirname, "../wallet")
    );

    if (institution === "org1") {
      await registerUserOrg1(userId, ccp, wallet);
    } else if (institution === "org2") {
      await registerUserOrg2(userId, ccp, wallet);
    } else if (institution === "org3") {
      await registerUserOrg3(userId, ccp, wallet);
    } else {
      return res.status(400).json({ message: "不支持的组织" });
    }

    const { contract } = await connectToNetwork(userId, institution);
    const callerIdBuffer = await contract.evaluateTransaction("GetCallerId");
    const callerId = callerIdBuffer.toString();

    await Pool.query(
      "INSERT INTO users (userId, password, institution, callerId) VALUES (?, ?, ?, ?)",
      [userId, passwordHash, institution, callerId]
    );

    console.log(
      `用户注册成功：${userId} (所属 ${institution}, Fabric身份已创建)`
    );
    res.status(201).json({ message: "注册成功" });
  } catch (error) {
    console.error("注册失败:", error);

    try {
      const wallet = await Wallets.newFileSystemWallet(
        path.join(__dirname, "../wallet")
      );
      await wallet.remove(userId);
      await Pool.query("DELETE FROM users WHERE userId = ?", [userId]);
    } catch (e) {
      console.error("回滚失败:", e);
    }

    res.status(500).json({
      message: error.message.includes("already registered")
        ? "用户名已被占用"
        : "注册失败",
    });
  }
};

module.exports = { login, register };
