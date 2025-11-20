const jwt = require("jsonwebtoken");
require("dotenv").config();

const SECRET_KEY = process.env.JWT_SECRET;
console.log(SECRET_KEY);
const EXPIRATION_TIME = "1d";

const jwtUtil = {
  /**
   * 生成 Token
   * @param {Object} payload
   * @returns token
   */
  generateToken({ id, userId, callerId, institution }) {
    if (!id || !userId || !callerId || !institution) {
      throw new Error("缺少必要字段: id, userId, callerId, institution");
    }

    return jwt.sign({ id, userId, callerId, institution }, SECRET_KEY, {
      expiresIn: EXPIRATION_TIME,
    });
  },

  /**
   * 校验 Token 是否有效
   * @param {String} token
   * @returns {Boolean}
   */
  validateToken(token) {
    try {
      jwt.verify(token, SECRET_KEY);
      return true;
    } catch (err) {
      console.error("Token 校验失败:", err.message);
      return false;
    }
  },

  /**
   * 解析 Token，获取 payload
   * @param {String} token
   * @returns {Object} - { userId, callerId, institution, iat, exp }
   */
  parseToken(token) {
    try {
      return jwt.verify(token, SECRET_KEY); // 同时会校验过期
    } catch (err) {
      console.error("Token 解析失败:", err.message);
      return null;
    }
  },

  /**
   * 统一校验 + 解析
   * @param {string} token
   * @returns {object} payload
   * @throws 错误直接抛出
   */
  verifyToken(token) {
    if (!token) {
      throw new Error("缺少 Token");
    }

    try {
      return jwt.verify(token, SECRET_KEY); // 成功时返回 payload
    } catch (err) {
      throw new Error("无效或过期的 Token");
    }
  },

  /**
   * 从请求头中解析用户信息,请求头获取token+解析+校验
   * @param {object} req - Express 请求对象
   * @returns {object} - { id, userId, callerId, institution }
   * @throws 错误直接抛出
   */
  parseUserFromToken(req) {
    const authHeader = req.headers["authorization"];
    
    if (!authHeader) throw new Error("未提供 Token");

    const token = authHeader.split(" ")[1];

    if (!token) throw new Error("Token 格式错误");

    const payload = jwtUtil.verifyToken(token); // 自动抛错
    return {
      id: payload.id,
      userId: payload.userId,
      callerId: payload.callerId,
      institution: payload.institution,
    };
  },

  /**
   * Express 中间件：验证 JWT Token
   * 用法: router.get('/path', jwtController.verifyTokenMiddleware, handler)
   */
  verifyTokenMiddleware(req, res, next) {
    try {
      const authHeader = req.headers["authorization"];


      if (!authHeader) {
        return res
          .status(401)
          .json({ success: false, message: "未提供 Token" });
      }

      const token = authHeader.split(" ")[1];

      if (!token) {
        return res
          .status(401)
          .json({ success: false, message: "Token 格式错误" });
      }

      const payload = jwt.verify(token, SECRET_KEY);

      // 将用户信息附加到请求对象
      req.user = {
        id: payload.id,
        userId: payload.userId,
        callerId: payload.callerId,
        institution: payload.institution,
      };

      next();
    } catch (err) {
      console.error("Token 验证失败:", err.message);
      return res
        .status(401)
        .json({ success: false, message: "无效或过期的 Token" });
    }
  },
};

module.exports = jwtUtil;
