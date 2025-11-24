# 生态环境数据空间系统 (Ecological Environment Data Space)

**Version 1.0**

## 项目简介

基于 Hyperledger Fabric 区块链的生态环境数据共享平台，实现多组织间的生态数据安全存储、权限管理和数据溯源。系统支持动物追踪、湖泊监测、植物生长、空气质量四大类生态数据的链上存储和权限化访问。

## 核心特性

### 1. 多组织架构
- **Org1 (数据提供方)**: 生态数据采集与上链，元数据管理
- **Org2 (数据消费方)**: 数据浏览、权限申请、链上数据访问
- **Org3 (监管方)**: 全网数据查看、权限审批、数据监管

### 2. 数据类型支持
- **动物追踪 (Animal Track)**: 动物ID、位置、健康状况、观察时间
- **湖泊监测 (Lake)**: 水质参数(pH、溶解氧、温度、透明度)、地理位置
- **植物生长 (Plant)**: 生长数据、土壤湿度、环境参数、地理位置
- **空气质量 (Air Quality)**: PM2.5、PM10、AQI、温湿度、地理位置

### 3. 权限管理系统
- 申请-审批流程: 数据消费方申请→监管方审批→授权访问
- 权限状态: 待审批(0)、已通过(1)、已拒绝(2)
- 细粒度控制: 基于资产ID的权限管理

### 4. 地理位置集成
- **元数据存储**: 湖泊/植物/空气站点在注册时记录经纬度
- **自动填充**: 数据上传时自动从元数据读取位置信息
- **位置展示**: 前端资产列表显示地理坐标

### 5. 数据完整性
- **唯一性约束**: animalID、lakeID、plantID、stationID 强制唯一
- **重复检测**: 元数据注册时自动检查ID重复
- **状态管理**: 使用 `status='active'` 标识有效记录

## 技术架构

### 后端技术栈
- **框架**: Node.js + Express 5.1.0
- **区块链**: Hyperledger Fabric 2.2.20
- **数据库**: MySQL 8.0 (mysql2 ^3.14.1)
- **身份认证**: JWT (jsonwebtoken ^9.0.2)
- **密码加密**: bcryptjs ^3.0.2
- **文件上传**: Multer ^2.0.2

### 前端技术栈
- 原生 JavaScript (ES6+)
- HTML5 + CSS3
- 动态表单生成与数据可视化

### 区块链网络
- **通道**: ecochannel
- **智能合约**: ecodata
- **共识机制**: Raft
- **组织数量**: 3 (Org1, Org2, Org3)

## 项目结构

```
Ecological-Environment-Data-Space/
├── server.js                    # 服务入口
├── db.js                        # MySQL 数据库连接池
├── gateway.js                   # Fabric Gateway 网络连接
├── package.json                 # 项目依赖配置
├── .env                         # 环境变量 (需手动创建)
│
├── controllers/                 # 业务逻辑控制器
│   ├── authControllers.js      # 用户认证 (登录/注册)
│   ├── org1Controllers.js      # Org1 数据提供方逻辑
│   ├── org2Controllers.js      # Org2 数据消费方逻辑
│   ├── org3Controllers.js      # Org3 监管方逻辑
│   ├── chaincontroller.js      # 区块链交互封装
│   └── aiController.js         # AI 功能扩展
│
├── routes/                      # API 路由定义
│   ├── auth.js                 # 认证路由
│   ├── org1.js                 # Org1 API
│   ├── org2.js                 # Org2 API
│   ├── org3.js                 # Org3 API
│   └── ai.js                   # AI API
│
├── Utils/                       # 工具类
│   └── jwtController.js        # JWT 令牌生成与验证
│
├── public/                      # 前端静态资源
│   ├── login.html              # 登录页面
│   ├── config.js               # 前端配置
│   ├── provider/               # Org1 数据提供方界面
│   │   └── index.js           # 元数据管理、数据上传
│   ├── receiver/               # Org2 数据消费方界面
│   │   └── index.js           # 资产浏览、权限申请
│   └── supervisor/             # Org3 监管方界面
│       └── index.js           # 权限审批、全局监控
│
├── fabric/                      # Fabric 网络配置
│   ├── connection-profile/     # 连接配置文件
│   │   ├── connection-org1.json
│   │   ├── connection-org2.json
│   │   └── connection-org3.json
│   └── pem/                    # CA TLS 证书
│       ├── tls-localhost-7054-ca-org1.pem
│       ├── tls-localhost-8054-ca-org2.pem
│       └── tls-localhost-9054-ca-org3.pem
│
├── scripts/                     # 初始化脚本
│   ├── enrollAdmin-org1.js     # Org1 管理员注册
│   ├── enrollAdmin-org2.js     # Org2 管理员注册
│   └── enrollAdmin-org3.js     # Org3 管理员注册
│
└── wallet/                      # Fabric 身份钱包
    ├── admin.id                # Org1 管理员身份
    ├── org2admin.id            # Org2 管理员身份
    ├── org3admin.id            # Org3 管理员身份
    └── *.id                    # 其他用户身份
```

## 数据库设计

### 核心表结构

#### Animal 表 (动物元数据)
```sql
- id (主键, 自增)
- animalID (唯一, 动物标识)
- animalName (动物名称)
- animalSpecies (物种)
- status (状态: 'active')
```

#### Lake 表 (湖泊元数据)
```sql
- id (主键, 自增)
- lakeID (唯一, 湖泊标识)
- lakeName (湖泊名称)
- latitude (纬度, DECIMAL 10,6)
- longitude (经度, DECIMAL 10,6)
- status (状态: 'active')
```

#### Plant 表 (植物元数据)
```sql
- id (主键, 自增)
- plantID (唯一, 植物标识)
- plantName (植物名称)
- plantSpecies (植物种类)
- latitude (纬度, DECIMAL 10,6)
- longitude (经度, DECIMAL 10,6)
- status (状态: 'active')
```

#### Air 表 (空气站点元数据)
```sql
- id (主键, 自增)
- stationID (唯一, 站点标识)
- stationName (站点名称)
- latitude (纬度, DECIMAL 10,6)
- longitude (经度, DECIMAL 10,6)
- status (状态: 'active')
```

#### permission 表 (权限管理)
```sql
- id (主键, 自增)
- objID (外键, 关联元数据表的id)
- assetType (资产类型: animal/lake/plant/air)
- permissionId (申请用户ID)
- permissionStatus (状态: 0待审批/1通过/2拒绝)
- createTime (申请时间)
```

## API 接口文档

### 认证接口 (/auth)
- `POST /auth/register` - 用户注册
- `POST /auth/login` - 用户登录

### Org1 接口 (/org1) - 数据提供方
**元数据管理**
- `POST /org1/metadata/animal` - 创建动物元数据
- `GET /org1/metadata/animal/:animalID` - 查询动物元数据
- `POST /org1/metadata/lake` - 创建湖泊元数据 (含经纬度)
- `GET /org1/metadata/lake/:lakeID` - 查询湖泊元数据
- `POST /org1/metadata/plant` - 创建植物元数据 (含经纬度)
- `GET /org1/metadata/plant/:plantID` - 查询植物元数据
- `POST /org1/metadata/air` - 创建空气站点元数据 (含经纬度)
- `GET /org1/metadata/air/:stationID` - 查询站点元数据

**数据上链**
- `POST /org1/chain/animal-track` - 动物追踪数据上链
- `POST /org1/chain/lake` - 湖泊监测数据上链
- `POST /org1/chain/plant` - 植物生长数据上链
- `POST /org1/chain/air-quality` - 空气质量数据上链

**资产概览**
- `GET /org1/assets/summary` - 获取资产统计摘要
- `GET /org1/assets/animals` - 获取动物列表
- `GET /org1/assets/lakes` - 获取湖泊列表
- `GET /org1/assets/plants` - 获取植物列表
- `GET /org1/assets/air-quality` - 获取空气站点列表

### Org2 接口 (/org2) - 数据消费方
- `GET /org2/assets` - 获取所有可访问资产
- `GET /org2/assets/:type/:globalId` - 获取资产详情
- `POST /org2/permission/apply` - 申请数据访问权限
- `GET /org2/permissions` - 查询我的权限申请
- `GET /org2/chain-data/:type/:businessId` - 获取链上数据
- `POST /org2/export/single-record` - 导出单条记录

### Org3 接口 (/org3) - 监管方
- `GET /org3/getAllRecords` - 获取所有链上记录
- `GET /org3/getAllAnimalRecords` - 获取所有动物记录
- `GET /org3/getAllLakeRecords` - 获取所有湖泊记录
- `GET /org3/getAllPlantRecords` - 获取所有植物记录
- `GET /org3/getAllWarningRecords` - 获取预警记录
- `POST /org3/getHistryAnimalTrack` - 查询动物历史轨迹
- `POST /org3/getHistryLake` - 查询湖泊历史数据
- `POST /org3/getHistryPlant` - 查询植物历史数据
- `POST /org3/getHistryAir` - 查询空气历史数据
- `GET /org3/getPermissions` - 获取所有权限申请
- `POST /org3/allowPermission` - 批准权限申请
- `POST /org3/updatepermissionStatus` - 更新权限状态

## 快速开始

### 前置要求
- Node.js >= 14.0
- MySQL >= 8.0
- Hyperledger Fabric 网络已部署 (包含3个组织)
- npm 或 yarn 包管理器

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd Ecological-Environment-Data-Space
```

2. **安装依赖**
```bash
npm install
```

3. **配置环境变量**

创建 `.env` 文件:
```env
JWT_SECRET=your_jwt_secret_key_here
OPENAI_API_KEY=your_openai_api_key (可选)
```

4. **配置数据库**

修改 `db.js` 中的数据库连接信息:
```javascript
const Pool = mysql.createPool({
  host: "your_mysql_host",
  port: 3306,
  user: "your_username",
  password: "your_password",
  database: "Eco_cloud"
});
```

执行数据库初始化脚本 (创建表结构):
```sql
-- Animal 表
CREATE TABLE Animal (
  id INT PRIMARY KEY AUTO_INCREMENT,
  animalID VARCHAR(50) UNIQUE NOT NULL,
  animalName VARCHAR(100) NOT NULL,
  animalSpecies VARCHAR(100),
  status VARCHAR(20) DEFAULT 'active'
);

-- Lake 表
CREATE TABLE Lake (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lakeID VARCHAR(50) UNIQUE NOT NULL,
  lakeName VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 6),
  longitude DECIMAL(10, 6),
  status VARCHAR(20) DEFAULT 'active'
);

-- Plant 表
CREATE TABLE Plant (
  id INT PRIMARY KEY AUTO_INCREMENT,
  plantID VARCHAR(50) UNIQUE NOT NULL,
  plantName VARCHAR(100) NOT NULL,
  plantSpecies VARCHAR(100),
  latitude DECIMAL(10, 6),
  longitude DECIMAL(10, 6),
  status VARCHAR(20) DEFAULT 'active'
);

-- Air 表
CREATE TABLE Air (
  id INT PRIMARY KEY AUTO_INCREMENT,
  stationID VARCHAR(50) UNIQUE NOT NULL,
  stationName VARCHAR(100) NOT NULL,
  latitude DECIMAL(10, 6),
  longitude DECIMAL(10, 6),
  status VARCHAR(20) DEFAULT 'active'
);

-- permission 表
CREATE TABLE permission (
  id INT PRIMARY KEY AUTO_INCREMENT,
  objID INT NOT NULL,
  assetType VARCHAR(20) NOT NULL,
  permissionId INT NOT NULL,
  permissionStatus INT DEFAULT 0,
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- users 表 (示例)
CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  organization VARCHAR(20) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

5. **注册 Fabric 管理员**
```bash
node scripts/enrollAdmin-org1.js
node scripts/enrollAdmin-org2.js
node scripts/enrollAdmin-org3.js
```

6. **启动服务**
```bash
node server.js
```

服务将在 `http://localhost:5000` 启动

7. **访问系统**

打开浏览器访问: `http://localhost:5000/login.html`

## 使用流程

### Org1 (数据提供方) 工作流程

1. **注册元数据**
   - 选择资产类型 (动物/湖泊/植物/空气)
   - 填写基本信息 (ID、名称、物种等)
   - 湖泊/植物/空气站点需填写经纬度
   - 系统自动检测ID重复

2. **上传数据**
   - 选择已注册的资产ID
   - 系统自动填充元数据信息 (名称、位置等)
   - 填写观测数据
   - 提交后自动上链

3. **查看资产**
   - 查看已注册的所有资产列表
   - 支持按类型筛选
   - 显示经纬度坐标

### Org2 (数据消费方) 工作流程

1. **浏览资产**
   - 查看所有可用数据资产
   - 按类型、状态筛选

2. **申请权限**
   - 选择感兴趣的资产
   - 提交访问权限申请
   - 等待监管方审批

3. **访问数据**
   - 权限通过后可访问链上数据
   - 查看完整历史记录
   - 支持数据导出

### Org3 (监管方) 工作流程

1. **权限审批**
   - 查看所有权限申请
   - 审核申请合理性
   - 批准或拒绝申请

2. **数据监管**
   - 查看所有链上数据
   - 监控数据质量
   - 生成预警报告

## 核心功能实现

### 1. 地理位置管理

**设计思路**: 将经纬度存储在元数据表中，数据上传时自动读取，避免重复输入。

**实现方式**:
```javascript
// 元数据注册时保存位置
async createLakeMetadata(req, res) {
  const { lakeID, lakeName, latitude, longitude } = req.body;
  // 检查ID重复
  const [existing] = await Pool.query('SELECT * FROM Lake WHERE lakeID = ?', [lakeID]);
  if (existing.length > 0) {
    return res.status(409).json({ message: '该湖泊ID已存在' });
  }
  // 插入数据
  await Pool.query('INSERT INTO Lake (lakeID, lakeName, latitude, longitude) VALUES (?, ?, ?, ?)', 
    [lakeID, lakeName, latitude, longitude]);
}

// 数据上传时读取位置
async createLakeData(req, res) {
  const { lakeID, pH, dissolvedOxygen, temperature } = req.body;
  // 从元数据读取位置
  const [metadata] = await Pool.query('SELECT latitude, longitude FROM Lake WHERE lakeID = ?', [lakeID]);
  const { latitude, longitude } = metadata[0];
  // 上链
  await contract.submitTransaction('createLakeData', lakeID, pH, dissolvedOxygen, temperature, latitude, longitude);
}
```

### 2. 权限管理系统

**关键点**: 使用元数据表的自增ID (globalId) 作为权限关联的外键，而非业务ID。

**原因**: 业务ID可能重复 (虽然现在有唯一性约束)，自增ID保证唯一性。

**实现逻辑**:
```javascript
// Org2 申请权限
async applyPermission(req, res) {
  const { globalId, assetType } = req.body;
  const userId = req.user.user_id;
  // 插入权限申请 (objID 使用元数据表的 id)
  await Pool.query('INSERT INTO permission (objID, assetType, permissionId, permissionStatus) VALUES (?, ?, ?, 0)', 
    [globalId, assetType, userId]);
}

// Org3 审批权限
async allowPermission(req, res) {
  const { id, status } = req.body; // id 为 permission 表的 id
  await Pool.query('UPDATE permission SET permissionStatus = ? WHERE id = ?', [status, id]);
}

// Org2 访问数据 (检查权限)
async getChainData(req, res) {
  const { type, businessId } = req.params; // businessId 为业务ID (如 lakeID)
  const userId = req.user.user_id;
  
  // 1. 通过业务ID查询 globalId (元数据表的 id)
  const [metadata] = await Pool.query(
    'SELECT id as globalId FROM Lake WHERE lakeID = ? AND status = "active" ORDER BY id DESC LIMIT 1', 
    [businessId]
  );
  const globalId = metadata[0].globalId;
  
  // 2. 检查权限
  const [permission] = await Pool.query(
    'SELECT * FROM permission WHERE objID = ? AND permissionId = ? AND permissionStatus = 1', 
    [globalId, userId]
  );
  if (permission.length === 0) {
    return res.status(403).json({ message: '未申请访问权限或权限未通过' });
  }
  
  // 3. 从区块链获取数据
  const result = await contract.evaluateTransaction('getHistryLake', businessId);
  res.json(JSON.parse(result));
}
```

### 3. 数据唯一性控制

**问题背景**: 早期移除了 UNIQUE 约束导致ID重复，造成权限查询失败。

**解决方案**:
1. 恢复数据库 UNIQUE 约束
2. 后端添加重复检测逻辑
3. 查询时使用 `status='active' ORDER BY id DESC LIMIT 1` 确保获取最新记录

**约束添加**:
```sql
ALTER TABLE Animal ADD UNIQUE INDEX idx_unique_animalID (animalID);
ALTER TABLE Lake ADD UNIQUE INDEX idx_unique_lakeID (lakeID);
ALTER TABLE Plant ADD UNIQUE INDEX idx_unique_plantID (plantID);
ALTER TABLE Air ADD UNIQUE INDEX idx_unique_stationID (stationID);
```

## 安全特性

1. **JWT 认证**: 所有 API 接口需携带有效令牌
2. **密码加密**: bcrypt 加密存储，防止明文泄露
3. **权限隔离**: 不同组织仅能访问授权数据
4. **数据溯源**: 区块链不可篡改特性保证数据真实性
5. **输入验证**: 后端验证所有参数，防止注入攻击

## 性能优化

1. **数据库连接池**: 复用连接，减少开销
2. **异步操作**: Promise/async-await 提升并发性能
3. **索引优化**: 在高频查询字段添加索引
4. **缓存机制**: 元数据缓存减少数据库查询


## 未来规划

- [ ] 实现权限有效期管理
- [ ] 添加数据分析仪表板
- [ ] 支持批量数据导入/导出
- [ ] 集成地图组件显示资产位置
- [ ] 实现数据预警规则引擎
- [ ] 添加移动端适配
- [ ] 集成 AI 数据分析功能

## 依赖版本

- **fabric-network**: ^2.2.20
- **fabric-ca-client**: ^2.2.20
- **express**: ^5.1.0
- **mysql2**: ^3.14.1
- **jsonwebtoken**: ^9.0.2
- **bcryptjs**: ^3.0.2
- **multer**: ^2.0.2
- **dotenv**: ^17.0.1
- **cors**: ^2.8.5

完整依赖列表详见 `package.json`。

## 许可证

详见 LICENSE 文件



---

**注意事项**:
1. 首次部署不包含 `node_modules` 和 `.env` 文件，需手动执行 `npm install` 并配置环境变量
2. 确保 Fabric 网络已正常运行，CA 服务可访问
3. 数据库需提前创建表结构并配置正确的连接信息
4. 生产环境请修改默认密钥和数据库凭证
