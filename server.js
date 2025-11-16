const express = require("express");
const bodyParser = require("body-parser");
const authRoutes = require("./routes/auth");
const org1Routes = require("./routes/org1");
<<<<<<< HEAD
=======
const org2Routes = require("./routes/org2");
>>>>>>> 66c5edf40f61533f5df6fd02770027de9aa4fccd
const org3Routes = require("./routes/org3");
const cors = require("cors");
require("dotenv").config();
const app = express();

const PORT = 5000;
app.use(cors());

app.use(bodyParser.json());
app.use(express.json());
app.use(express.static("public"));

// 请求日志中间件
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

app.use("/auth", authRoutes);
app.use("/org1", org1Routes);
app.use("/org2", org2Routes);
app.use("/org3", org3Routes);

//端口监听路由
app.listen(PORT, "0.0.0.0", () => {
  console.log("当前 JWT_SECRET:", process.env.JWT_SECRET);
  console.log(`服务器已启动，监听端口 ${PORT}`);
});
