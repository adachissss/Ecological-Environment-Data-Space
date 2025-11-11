const express = require("express");
const bodyParser = require("body-parser");
const authRoutes = require("./routes/auth");
const cors = require("cors");
require("dotenv").config();
const app = express();

const PORT = 5000;
app.use(cors());
// app.options('*', cors());

app.use("/files", express.static("temp-file"));

app.use(bodyParser.json());
app.use(express.json());
app.use("/auth", authRoutes);


//端口监听路由
app.listen(PORT, "0.0.0.0", () => {
  console.log("当前 JWT_SECRET:", process.env.JWT_SECRET);
  console.log(`服务器已启动，监听端口 ${PORT}`);
});
