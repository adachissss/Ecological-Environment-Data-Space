// 配置
// 自动使用当前访问的域名（支持 localhost 和 ngrok）
const API_BASE_URL = window.location.origin;
let currentTab = "animal";
let currentPage = 1;
const pageLimit = 10;
let allAssetsData = []; // 存储所有数据用于筛选
let filteredData = []; // 筛选后的数据

// 页面加载时初始化
document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
  loadUserInfo();
  loadSummary();
  loadAssets(currentTab);
});

// 检查登录状态
function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("请先登录");
    window.location.href = "../login.html";
    return;
  }
}

// 获取 token
function getToken() {
  return localStorage.getItem("token");
}

// 加载用户信息
async function loadUserInfo() {
  try {
    const userId = localStorage.getItem("userId");
    if (userId) {
      document.getElementById("username").textContent = userId;
    }
  } catch (error) {
    console.error("加载用户信息失败:", error);
  }
}

// 加载统计数据
async function loadSummary() {
  try {
    const response = await fetch(`${API_BASE_URL}/org1/assets/summary`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    if (response.status === 401) {
      alert("登录已过期，请重新登录");
      logout();
      return;
    }

    const result = await response.json();

    if (result.data && result.data.summary) {
      const summary = result.data.summary;

      // 更新统计卡片
      summary.forEach((item) => {
        const totalCount = item.total_count || 0;

        if (item.asset_type === "animal_track") {
          document.getElementById("animal-count").textContent = totalCount;
        } else if (item.asset_type === "lake") {
          document.getElementById("lake-count").textContent = totalCount;
        } else if (item.asset_type === "air_quality") {
          document.getElementById("air-count").textContent = totalCount;
        } else if (item.asset_type === "plant") {
          document.getElementById("plant-count").textContent = totalCount;
        }
      });
    }
  } catch (error) {
    console.error("加载统计数据失败:", error);
  }
}

// 切换标签
function switchTab(tab) {
  currentTab = tab;
  currentPage = 1;

  // 更新按钮状态
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");

  // 加载对应数据
  loadAssets(tab);
}

// 加载资产数据
async function loadAssets(type) {
  const tableContent = document.getElementById("table-content");
  tableContent.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>正在加载数据...</p>
    </div>
  `;

  try {
    let endpoint = "";
    switch (type) {
      case "animal":
        endpoint = "animal-tracks";
        break;
      case "lake":
        endpoint = "lakes";
        break;
      case "air":
        endpoint = "air-quality";
        break;
      case "plant":
        endpoint = "plants";
        break;
    }

    const response = await fetch(
      `${API_BASE_URL}/org1/assets/${endpoint}?page=1&limit=1000`,
      {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    if (response.status === 401) {
      alert("登录已过期，请重新登录");
      logout();
      return;
    }

    const result = await response.json();

    if (result.data && result.data.length > 0) {
      allAssetsData = result.data;
      filteredData = result.data;
      renderTable(type, filteredData);
    } else {
      allAssetsData = [];
      filteredData = [];
      tableContent.innerHTML = `
        <div class="empty-data">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
          </svg>
          <p>暂无数据</p>
        </div>
      `;
    }
  } catch (error) {
    console.error("加载资产数据失败:", error);
    tableContent.innerHTML = `
      <div class="empty-data">
        <p>加载失败，请稍后重试</p>
      </div>
    `;
  }
}

// 应用筛选
function applyFilters() {
  const searchText = document.getElementById("search-input").value.toLowerCase();

  filteredData = allAssetsData.filter((asset) => {
    // 搜索筛选
    if (searchText) {
      const searchFields = [
        asset.id,
        asset.animalID,
        asset.lakeID,
        asset.plantID,
        asset.animalName,
        asset.lakeName,
        asset.plantName,
        asset.species,
        asset.status,
      ]
        .filter((f) => f)
        .map((f) => f.toString().toLowerCase());

      if (!searchFields.some((field) => field.includes(searchText))) {
        return false;
      }
    }

    return true;
  });

  renderTable(currentTab, filteredData);
}

// 重置筛选
function resetFilters() {
  document.getElementById("search-input").value = "";
  filteredData = allAssetsData;
  renderTable(currentTab, filteredData);
}

// 渲染表格
function renderTable(type, data) {
  const tableContent = document.getElementById("table-content");

  if (!data || data.length === 0) {
    tableContent.innerHTML = `
      <div class="empty-data">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
        </svg>
        <p>没有找到符合条件的数据</p>
      </div>
    `;
    return;
  }

  let tableHTML = "";

  switch (type) {
    case "animal":
      tableHTML = renderAnimalTable(data);
      break;
    case "lake":
      tableHTML = renderLakeTable(data);
      break;
    case "air":
      tableHTML = renderAirTable(data);
      break;
    case "plant":
      tableHTML = renderPlantTable(data);
      break;
  }

  tableContent.innerHTML = tableHTML;
}

// 渲染动物轨迹表格
function renderAnimalTable(data) {
  return `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>动物ID</th>
          <th>动物名称</th>
          <th>物种</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.id}</small></td>
            <td><strong>${item.animalID}</strong></td>
            <td>${item.animalName || '-'}</td>
            <td>${item.species || '-'}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// 渲染湖泊数据表格
function renderLakeTable(data) {
  return `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>湖泊ID</th>
          <th>湖泊名称</th>
          <th>纬度</th>
          <th>经度</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.id}</small></td>
            <td><strong>${item.lakeID}</strong></td>
            <td>${item.lakeName || '-'}</td>
            <td>${item.latitude || '-'}</td>
            <td>${item.longitude || '-'}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// 渲染空气质量表格
function renderAirTable(data) {
  return `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>监测站ID</th>
          <th>监测站名称</th>
          <th>纬度</th>
          <th>经度</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.id}</small></td>
            <td><strong>${item.stationID}</strong></td>
            <td>${item.stationName || '-'}</td>
            <td>${item.latitude || '-'}</td>
            <td>${item.longitude || '-'}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// 渲染植物数据表格
function renderPlantTable(data) {
  return `
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>植物ID</th>
          <th>植物名称</th>
          <th>物种</th>
          <th>纬度</th>
          <th>经度</th>
          <th>状态</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.id}</small></td>
            <td><strong>${item.plantID}</strong></td>
            <td>${item.plantName || '-'}</td>
            <td>${item.species || '-'}</td>
            <td>${item.latitude || '-'}</td>
            <td>${item.longitude || '-'}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// 渲染审核状态徽章
function renderAuditBadge(status) {
  const statusMap = {
    0: { text: "待审核", class: "badge-pending" },
    1: { text: "已通过", class: "badge-approved" },
    2: { text: "已驳回", class: "badge-rejected" },
  };
  const statusObj = statusMap[status] || { text: "未知", class: "" };
  return `<span class="status-badge ${statusObj.class}">${statusObj.text}</span>`;
}

// 渲染上链状态徽章
function renderChainBadge(txId) {
  if (txId) {
    return '<span class="status-badge badge-approved">已上链</span>';
  }
  return '<span class="status-badge" style="background:#f0f0f0;color:#666;">未上链</span>';
}

// 渲染操作按钮
// ====================
// 创建资产模态窗口相关函数
// ====================
let selectedCreateType = '';

// 检查动物ID是否已存在，如果存在则自动填充信息
async function checkAnimalExists() {
  const animalId = document.getElementById('create-animal-id')?.value?.trim();
  if (!animalId) return;
  
  const nameInput = document.getElementById('create-animal-name');
  const speciesInput = document.getElementById('create-species');
  const nameHint = document.getElementById('animal-name-hint');
  const speciesHint = document.getElementById('species-hint');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/animal/${animalId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        // 动物已存在，自动填充信息并禁用编辑
        nameInput.value = result.data.animalName;
        speciesInput.value = result.data.species;
        nameInput.readOnly = true;
        speciesInput.readOnly = true;
        nameInput.style.backgroundColor = '#f0f0f0';
        speciesInput.style.backgroundColor = '#f0f0f0';
        nameHint.style.display = 'block';
        nameHint.style.color = '#28a745';
        nameHint.textContent = '✓ 已自动填充（该动物已存在）';
        speciesHint.style.display = 'block';
        speciesHint.style.color = '#28a745';
        speciesHint.textContent = '✓ 已自动填充';
      }
    } else {
      // 动物不存在，保持可编辑
      nameInput.value = '';
      speciesInput.value = '';
      nameInput.readOnly = false;
      speciesInput.readOnly = false;
      nameInput.style.backgroundColor = '';
      speciesInput.style.backgroundColor = '';
      nameHint.style.display = 'block';
      nameHint.style.color = '#6c757d';
      nameHint.textContent = '新动物，请输入名称';
      speciesHint.style.display = 'block';
      speciesHint.style.color = '#6c757d';
      speciesHint.textContent = '新动物，请输入物种';
    }
  } catch (error) {
    console.error('查询动物信息失败:', error);
    // 出错时保持可编辑
    nameInput.readOnly = false;
    speciesInput.readOnly = false;
    nameInput.style.backgroundColor = '';
    speciesInput.style.backgroundColor = '';
  }
}

// 检查湖泊ID是否已存在
async function checkLakeExists() {
  const lakeId = document.getElementById('create-lake-id')?.value?.trim();
  if (!lakeId) return;
  
  const nameInput = document.getElementById('create-lake-name');
  const nameHint = document.getElementById('lake-name-hint');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/lake/${lakeId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.lakeName;
        nameInput.readOnly = true;
        nameInput.style.backgroundColor = '#f0f0f0';
        nameHint.style.display = 'block';
        nameHint.style.color = '#28a745';
        nameHint.textContent = '✓ 已自动填充（该湖泊已存在）';
      }
    } else {
      nameInput.value = '';
      nameInput.readOnly = false;
      nameInput.style.backgroundColor = '';
      nameHint.style.display = 'block';
      nameHint.style.color = '#6c757d';
      nameHint.textContent = '新湖泊，请输入名称';
    }
  } catch (error) {
    console.error('查询湖泊信息失败:', error);
    nameInput.readOnly = false;
    nameInput.style.backgroundColor = '';
  }
}

// 检查植物ID是否已存在
async function checkPlantExists() {
  const plantId = document.getElementById('create-plant-id')?.value?.trim();
  if (!plantId) return;
  
  const nameInput = document.getElementById('create-plant-name');
  const speciesInput = document.getElementById('create-species');
  const nameHint = document.getElementById('plant-name-hint');
  const speciesHint = document.getElementById('plant-species-hint');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/plant/${plantId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.plantName;
        speciesInput.value = result.data.species;
        nameInput.readOnly = true;
        speciesInput.readOnly = true;
        nameInput.style.backgroundColor = '#f0f0f0';
        speciesInput.style.backgroundColor = '#f0f0f0';
        nameHint.style.display = 'block';
        nameHint.style.color = '#28a745';
        nameHint.textContent = '✓ 已自动填充（该植物已存在）';
        speciesHint.style.display = 'block';
        speciesHint.style.color = '#28a745';
        speciesHint.textContent = '✓ 已自动填充';
      }
    } else {
      nameInput.value = '';
      speciesInput.value = '';
      nameInput.readOnly = false;
      speciesInput.readOnly = false;
      nameInput.style.backgroundColor = '';
      speciesInput.style.backgroundColor = '';
      nameHint.style.display = 'block';
      nameHint.style.color = '#6c757d';
      nameHint.textContent = '新植物，请输入名称';
      speciesHint.style.display = 'block';
      speciesHint.style.color = '#6c757d';
      speciesHint.textContent = '新植物，请输入物种';
    }
  } catch (error) {
    console.error('查询植物信息失败:', error);
    nameInput.readOnly = false;
    speciesInput.readOnly = false;
    nameInput.style.backgroundColor = '';
    speciesInput.style.backgroundColor = '';
  }
}

// 检查空气监测站ID是否已存在
async function checkAirStationExists() {
  const stationId = document.getElementById('create-station-id')?.value?.trim();
  if (!stationId) return;
  
  const nameInput = document.getElementById('create-station-name');
  const nameHint = document.getElementById('station-name-hint');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/air/${stationId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.stationName;
        nameInput.readOnly = true;
        nameInput.style.backgroundColor = '#f0f0f0';
        nameHint.style.display = 'block';
        nameHint.style.color = '#28a745';
        nameHint.textContent = '✓ 已自动填充（该监测站已存在）';
      }
    } else {
      nameInput.value = '';
      nameInput.readOnly = false;
      nameInput.style.backgroundColor = '';
      nameHint.style.display = 'block';
      nameHint.style.color = '#6c757d';
      nameHint.textContent = '新监测站，请输入名称';
    }
  } catch (error) {
    console.error('查询监测站信息失败:', error);
    nameInput.readOnly = false;
    nameInput.style.backgroundColor = '';
  }
}

function openCreateModal() {
  document.getElementById('createModal').classList.add('show');
  document.getElementById('type-selector').style.display = 'grid';
  document.getElementById('createForm').style.display = 'none';
  document.getElementById('registerMetadataBtn').style.display = 'none';
  document.getElementById('uploadToChainBtn').style.display = 'none';
  document.getElementById('create-message').textContent = '';
  selectedCreateType = '';
}

function closeCreateModal() {
  document.getElementById('createModal').classList.remove('show');
  document.getElementById('createForm').reset();
  selectedCreateType = '';
}

function selectAssetType(type) {
  selectedCreateType = type;
  document.getElementById('type-selector').style.display = 'none';
  
  const formFields = document.getElementById('create-form-fields');
  formFields.innerHTML = getCreateFormFields(type);
  
  document.getElementById('createForm').style.display = 'block';
  document.getElementById('registerMetadataBtn').style.display = 'inline-block';
  document.getElementById('uploadToChainBtn').style.display = 'inline-block';
  
  // 为各类型ID字段添加自动查询监听
  setTimeout(() => {
    if (type === 'animal') {
      const animalIdInput = document.getElementById('create-animal-id');
      if (animalIdInput) {
        animalIdInput.addEventListener('blur', checkAnimalExists);
      }
    } else if (type === 'lake') {
      const lakeIdInput = document.getElementById('create-lake-id');
      if (lakeIdInput) {
        lakeIdInput.addEventListener('blur', checkLakeExists);
      }
    } else if (type === 'plant') {
      const plantIdInput = document.getElementById('create-plant-id');
      if (plantIdInput) {
        plantIdInput.addEventListener('blur', checkPlantExists);
      }
    } else if (type === 'air') {
      const stationIdInput = document.getElementById('create-station-id');
      if (stationIdInput) {
        stationIdInput.addEventListener('blur', checkAirStationExists);
      }
    }
  }, 100);
}

function getCreateFormFields(type) {
  switch(type) {
    case 'animal':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">元数据（保存到数据库）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>动物ID <span class="required">*</span></label>
            <input type="text" id="create-animal-id" required placeholder="如: A001">
            <small style="color:#999;">业务编号，用于标识该动物。输入后自动检查是否已存在</small>
          </div>
          <div class="form-group">
            <label>动物名称 <span class="required">*</span></label>
            <input type="text" id="create-animal-name" required placeholder="如: 东北虎">
            <small id="animal-name-hint" style="color:#999;display:none;">已自动填充</small>
          </div>
          <div class="form-group">
            <label>物种 <span class="required">*</span></label>
            <input type="text" id="create-species" required placeholder="如: 虎">
            <small id="species-hint" style="color:#999;display:none;">已自动填充</small>
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">详细数据（上传到区块链）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>事件时间</label>
            <input type="datetime-local" id="create-event-time" placeholder="留空则使用当前时间">
            <small style="color:#999;">可选，留空则使用当前时间</small>
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-latitude" required placeholder="如: 45.756">
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-longitude" required placeholder="如: 126.642">
          </div>
        </div>
      `;
    
    case 'lake':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">元数据（保存到数据库）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>湖泊ID <span class="required">*</span></label>
            <input type="text" id="create-lake-id" required placeholder="如: L001">
            <small style="color:#999;">业务编号，输入后自动检查是否已存在</small>
          </div>
          <div class="form-group">
            <label>湖泊名称 <span class="required">*</span></label>
            <input type="text" id="create-lake-name" required placeholder="如: 洞庭湖">
            <small id="lake-name-hint" style="color:#999;display:none;"></small>
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">详细数据（上传到区块链）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>事件时间</label>
            <input type="datetime-local" id="create-event-time" placeholder="留空则使用当前时间">
            <small style="color:#999;">可选，留空则使用当前时间</small>
          </div>
          <div class="form-group">
            <label>水质 <span class="required">*</span></label>
            <input type="text" id="create-water-quality" required placeholder="如: 良好">
          </div>
          <div class="form-group">
            <label>水温(℃) <span class="required">*</span></label>
            <input type="number" step="any" id="create-temperature" required>
          </div>
          <div class="form-group">
            <label>深度(m) <span class="required">*</span></label>
            <input type="number" step="any" id="create-depth" required>
          </div>
          <div class="form-group">
            <label>污染物水平 <span class="required">*</span></label>
            <input type="text" id="create-pollutant-level" required placeholder="如: 低">
          </div>
          <div class="form-group">
            <label>水位(m) <span class="required">*</span></label>
            <input type="number" step="any" id="create-water-level" required>
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-latitude" required>
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-longitude" required>
          </div>
        </div>
      `;
    
    case 'air':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">元数据（保存到数据库）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>监测站ID <span class="required">*</span></label>
            <input type="text" id="create-air-id" required placeholder="如: AIR001">
            <small style="color:#999;">业务编号，用于标识该监测站</small>
          </div>
          <div class="form-group">
            <label>监测站名称 <span class="required">*</span></label>
            <input type="text" id="create-air-name" required placeholder="如: 缙云一号观测站">
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">详细数据（上传到区块链）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-latitude" required placeholder="如: 39.904">
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-longitude" required placeholder="如: 116.407">
          </div>
          <div class="form-group">
            <label>PM2.5 (μg/m³) <span class="required">*</span></label>
            <input type="number" step="any" id="create-pm25" required>
          </div>
          <div class="form-group">
            <label>PM10 (μg/m³) <span class="required">*</span></label>
            <input type="number" step="any" id="create-pm10" required>
          </div>
          <div class="form-group">
            <label>CO2 (ppm)</label>
            <input type="number" step="any" id="create-co2" placeholder="二氧化碳浓度">
          </div>
          <div class="form-group">
            <label>温度 (℃)</label>
            <input type="number" step="any" id="create-temperature" placeholder="环境温度">
          </div>
          <div class="form-group">
            <label>湿度 (%)</label>
            <input type="number" step="any" id="create-humidity" placeholder="相对湿度">
          </div>
        </div>
      `;
    
    case 'plant':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">元数据（保存到数据库）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>植物ID <span class="required">*</span></label>
            <input type="text" id="create-plant-id" required placeholder="如: P001">
          </div>
          <div class="form-group">
            <label>植物名称 <span class="required">*</span></label>
            <input type="text" id="create-plant-name" required placeholder="如: 红松">
          </div>
          <div class="form-group">
            <label>物种 <span class="required">*</span></label>
            <input type="text" id="create-species" required placeholder="如: 松科">
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">详细数据（上传到区块链）</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>事件时间</label>
            <input type="datetime-local" id="create-event-time">
            <small style="color:#999;">可选，留空则使用当前时间</small>
          </div>
          <div class="form-group">
            <label>生长状态 <span class="required">*</span></label>
            <input type="text" id="create-growth-status" required placeholder="如: healthy">
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-latitude" required>
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="create-longitude" required>
          </div>
          <div class="form-group">
            <label>生长阶段 <span class="required">*</span></label>
            <input type="text" id="create-growth-stage" required placeholder="如: 成熟期">
          </div>
        </div>
        <div class="form-group">
          <label>环境条件 (JSON)</label>
          <textarea id="create-environment-conditions" rows="3" placeholder='{"soil":"肥沃","sunlight":"充足","temperature":25,"humidity":60}'></textarea>
          <small style="color: #666; display: block; margin-top: 5px;">可选字段，可输入空对象 {} 或完整 JSON</small>
        </div>
      `;
    
    default:
      return '<p>请选择资产类型</p>';
  }
}

// 步骤1：注册元数据到数据库
async function registerMetadata() {
  const messageEl = document.getElementById('create-message');
  messageEl.className = '';
  messageEl.textContent = '';
  messageEl.style.display = 'none';
  
  if (!selectedCreateType) {
    messageEl.className = 'message error show';
    messageEl.textContent = '请选择资产类型';
    messageEl.style.display = 'block';
    return;
  }

  // 收集表单数据
  const formData = collectCreateFormData(selectedCreateType);
  if (!formData) {
    messageEl.className = 'message error show';
    messageEl.textContent = '请填写所有必填字段';
    messageEl.style.display = 'block';
    return;
  }

  try {
    messageEl.className = 'message show';
    messageEl.textContent = '正在注册元数据...';
    messageEl.style.display = 'block';
    messageEl.style.background = '#d1ecf1';
    messageEl.style.color = '#0c5460';

    const metadataEndpoints = {
      'animal': '/org1/metadata/animal',
      'lake': '/org1/metadata/lake',
      'plant': '/org1/metadata/plant',
      'air': '/org1/metadata/air'
    };

    const metadataResponse = await fetch(`${API_BASE_URL}${metadataEndpoints[selectedCreateType]}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(formData.metadata)
    });

    const metadataResult = await metadataResponse.json();

    if (metadataResponse.ok && metadataResult.success) {
      messageEl.className = 'message success show';
      messageEl.textContent = '✅ 元数据注册成功！现在可以上传详细数据到区块链';
      messageEl.style.display = 'block';
      
      // 刷新列表
      setTimeout(() => {
        loadSummary();
        loadAssets(currentTab);
      }, 1000);
    } else if (metadataResponse.status === 409) {
      messageEl.className = 'message error show';
      messageEl.textContent = '该ID的元数据已存在';
      messageEl.style.display = 'block';
    } else {
      throw new Error(metadataResult.message || '元数据注册失败');
    }
  } catch (error) {
    console.error('注册元数据失败:', error);
    messageEl.className = 'message error show';
    messageEl.textContent = '❌ ' + error.message;
    messageEl.style.display = 'block';
  }
}

// 步骤2：上传数据到区块链
async function uploadToChain() {
  const messageEl = document.getElementById('create-message');
  messageEl.className = '';
  messageEl.textContent = '';
  messageEl.style.display = 'none';
  
  if (!selectedCreateType) {
    messageEl.className = 'message error show';
    messageEl.textContent = '请选择资产类型';
    messageEl.style.display = 'block';
    return;
  }

  // 收集表单数据
  const formData = collectCreateFormData(selectedCreateType);
  if (!formData) {
    messageEl.className = 'message error show';
    messageEl.textContent = '请填写所有必填字段';
    messageEl.style.display = 'block';
    return;
  }

  try {
    messageEl.className = 'message show';
    messageEl.textContent = '正在上传到区块链...';
    messageEl.style.display = 'block';
    messageEl.style.background = '#d1ecf1';
    messageEl.style.color = '#0c5460';

    const chainEndpoints = {
      'animal': '/org1/chain/animal-track',
      'lake': '/org1/chain/lake',
      'plant': '/org1/chain/plant',
      'air': '/org1/chain/air-quality'
    };

    const chainResponse = await fetch(`${API_BASE_URL}${chainEndpoints[selectedCreateType]}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(formData.chainData)
    });

    const chainResult = await chainResponse.json();

    if (chainResponse.ok && chainResult.success) {
      messageEl.className = 'message success show';
      messageEl.textContent = '✅ 上链成功！数据已写入区块链';
      messageEl.style.display = 'block';
      
      setTimeout(() => {
        closeCreateModal();
        loadSummary();
        loadAssets(currentTab);
      }, 2000);
    } else {
      throw new Error(chainResult.message || '上链失败');
    }
  } catch (error) {
    console.error('上链失败:', error);
    messageEl.className = 'message error show';
    messageEl.textContent = error.message || '创建失败，请稍后重试';
    messageEl.style.display = 'block';
  }
}

function collectCreateFormData(type) {
  try {
    switch(type) {
      case 'animal':
        const animalID = document.getElementById('create-animal-id')?.value;
        const animalName = document.getElementById('create-animal-name')?.value;
        const species = document.getElementById('create-species')?.value;
        const latitude = document.getElementById('create-latitude')?.value;
        const longitude = document.getElementById('create-longitude')?.value;
        const eventTime = document.getElementById('create-event-time')?.value;

        if (!animalID || !animalName || !species || !latitude || !longitude) {
          return null;
        }

        const chainData = {
          animalId: animalID,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude)
        };
        
        // 如果用户填写了eventTime，转换为ISO 8601格式
        if (eventTime) {
          chainData.eventTime = new Date(eventTime).toISOString();
        }

        return {
          metadata: {
            animalID,
            animalName,
            species
          },
          chainData
        };

      case 'lake':
        const lakeID = document.getElementById('create-lake-id')?.value;
        const lakeName = document.getElementById('create-lake-name')?.value;
        const waterQuality = document.getElementById('create-water-quality')?.value;
        const temperature = document.getElementById('create-temperature')?.value;
        const depth = document.getElementById('create-depth')?.value;
        const pollutantLevel = document.getElementById('create-pollutant-level')?.value;
        const waterLevel = document.getElementById('create-water-level')?.value;
        const lakeLat = document.getElementById('create-latitude')?.value;
        const lakeLng = document.getElementById('create-longitude')?.value;
        const lakeEventTime = document.getElementById('create-event-time')?.value;

        if (!lakeID || !lakeName || !waterQuality || !temperature || !depth || !pollutantLevel || !waterLevel || !lakeLat || !lakeLng) {
          return null;
        }

        const lakeChainData = {
          lakeId: lakeID,
          name: lakeName,
          waterQuality,
          temperature: parseFloat(temperature),
          depth: parseFloat(depth),
          pollutantLevel,
          waterLevel: parseFloat(waterLevel),
          latitude: parseFloat(lakeLat),
          longitude: parseFloat(lakeLng)
        };
        
        if (lakeEventTime) {
          lakeChainData.eventTime = new Date(lakeEventTime).toISOString();
        }

        return {
          metadata: {
            lakeID,
            lakeName
          },
          chainData: lakeChainData
        };

      case 'plant':
        const plantID = document.getElementById('create-plant-id')?.value;
        const plantName = document.getElementById('create-plant-name')?.value;
        const plantSpecies = document.getElementById('create-species')?.value;
        const growthStatus = document.getElementById('create-growth-status')?.value;
        const plantLat = document.getElementById('create-latitude')?.value;
        const plantLng = document.getElementById('create-longitude')?.value;
        const growthStage = document.getElementById('create-growth-stage')?.value;
        const envConditions = document.getElementById('create-environment-conditions')?.value || '{}';
        const plantEventTime = document.getElementById('create-event-time')?.value;

        if (!plantID || !plantName || !plantSpecies || !growthStatus || !plantLat || !plantLng || !growthStage) {
          return null;
        }

        const plantChainData = {
          plantId: plantID,
          species: plantSpecies,
          growthStatus,
          latitude: parseFloat(plantLat),
          longitude: parseFloat(plantLng),
          growthStage,
          environmentConditions: envConditions
        };
        
        if (plantEventTime) {
          plantChainData.eventTime = new Date(plantEventTime).toISOString();
        }

        return {
          metadata: {
            plantID,
            plantName,
            species: plantSpecies
          },
          chainData: plantChainData
        };

      case 'air':
        const airID = document.getElementById('create-air-id')?.value;
        const airName = document.getElementById('create-air-name')?.value;
        const airLat = document.getElementById('create-latitude')?.value;
        const airLng = document.getElementById('create-longitude')?.value;
        const pm25 = document.getElementById('create-pm25')?.value;
        const pm10 = document.getElementById('create-pm10')?.value;
        const co2 = document.getElementById('create-co2')?.value;
        const airTemp = document.getElementById('create-temperature')?.value;
        const humidity = document.getElementById('create-humidity')?.value;
        const airEventTime = document.getElementById('create-event-time')?.value;

        if (!airID || !airName || !airLat || !airLng || !pm25 || !pm10) {
          return null;
        }

        const airChainData = {
          stationId: airID,
          latitude: parseFloat(airLat),
          longitude: parseFloat(airLng),
          pm25: parseFloat(pm25),
          pm10: parseFloat(pm10),
          co2: co2 ? parseFloat(co2) : 0,
          temperature: airTemp ? parseFloat(airTemp) : 0,
          humidity: humidity ? parseFloat(humidity) : 0
        };
        
        if (airEventTime) {
          airChainData.eventTime = new Date(airEventTime).toISOString();
        }

        return {
          metadata: {
            stationID: airID,
            stationName: airName
          },
          chainData: airChainData
        };

      default:
        return null;
    }
  } catch (error) {
    console.error('收集表单数据失败:', error);
    return null;
  }
}

// ====================
// 管理/查看资产模态窗口相关函数
// ====================
let currentManageAsset = null;

async function openEditModal(assetId, type) {
  const asset = allAssetsData.find(a => a.asset_id === assetId);
  if (!asset) {
    alert('资产不存在');
    return;
  }

  currentManageAsset = { ...asset, type };
  
  document.getElementById('manage-modal-title').textContent = '编辑资产';
  document.getElementById('manageModal').classList.add('show');
  document.getElementById('manage-message').textContent = '';
  
  // 填充资产信息
  document.getElementById('info-asset-id').textContent = asset.asset_id;
  document.getElementById('info-audit-status').innerHTML = renderAuditBadge(asset.audit_status);
  document.getElementById('info-chain-status').innerHTML = renderChainBadge(asset.tx_id);
  document.getElementById('info-created-at').textContent = formatDate(asset.created_at);
  
  // 审核意见
  if (asset.audit_comment) {
    document.getElementById('audit-comment-row').style.display = 'flex';
    document.getElementById('info-audit-comment').textContent = asset.audit_comment;
  } else {
    document.getElementById('audit-comment-row').style.display = 'none';
  }
  
  // 填充表单
  document.getElementById('manage-asset-id').value = asset.asset_id;
  document.getElementById('manage-asset-type').value = type;
  
  const formFields = document.getElementById('manage-form-fields');
  formFields.innerHTML = getEditFormFields(type, asset);
  
  // 控制按钮显示
  const canEdit = asset.audit_status == 0;
  const canChain = asset.audit_status == 1 && !asset.tx_id;
  
  document.getElementById('submitEditBtn').style.display = canEdit ? 'block' : 'none';
  document.getElementById('uploadChainBtn').style.display = canChain ? 'block' : 'none';
  
  // 如果不可编辑，禁用表单
  if (!canEdit) {
    const inputs = formFields.querySelectorAll('input, textarea, select');
    inputs.forEach(input => input.disabled = true);
  }
}

function openViewModal(asset) {
  currentManageAsset = null;
  
  document.getElementById('manage-modal-title').textContent = '资产详情';
  document.getElementById('manageModal').classList.add('show');
  document.getElementById('manage-message').textContent = '';
  
  // 填充资产信息
  document.getElementById('info-asset-id').textContent = asset.asset_id;
  document.getElementById('info-audit-status').innerHTML = renderAuditBadge(asset.audit_status);
  document.getElementById('info-chain-status').innerHTML = renderChainBadge(asset.tx_id);
  document.getElementById('info-created-at').textContent = formatDate(asset.created_at);
  
  // 审核意见
  if (asset.audit_comment) {
    document.getElementById('audit-comment-row').style.display = 'flex';
    document.getElementById('info-audit-comment').textContent = asset.audit_comment;
  } else {
    document.getElementById('audit-comment-row').style.display = 'none';
  }
  
  // 显示所有字段（只读）
  const formFields = document.getElementById('manage-form-fields');
  formFields.innerHTML = `<pre style="background:#f5f5f5;padding:15px;border-radius:5px;overflow:auto;">${JSON.stringify(asset, null, 2)}</pre>`;
  
  // 隐藏所有操作按钮
  document.getElementById('submitEditBtn').style.display = 'none';
  document.getElementById('uploadChainBtn').style.display = 'none';
}

function closeManageModal() {
  document.getElementById('manageModal').classList.remove('show');
  currentManageAsset = null;
}

function getEditFormFields(type, asset) {
  const formatDatetimeLocal = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const offset = date.getTimezoneOffset() * 60000;
    const localDate = new Date(date.getTime() - offset);
    return localDate.toISOString().slice(0, 16);
  };

  const baseFields = `
    <div class="form-group">
      <label>业务ID</label>
      <input type="text" id="edit-business-id" value="${asset.business_id || ''}" readonly>
    </div>
  `;

  switch(type) {
    case 'animal':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>动物ID <span style="color:red;">*</span></label>
            <input type="text" id="edit-animal-id" value="${asset.animal_id || ''}" required>
          </div>
          <div class="form-group">
            <label>经度 <span style="color:red;">*</span></label>
            <input type="number" step="any" id="edit-longitude" value="${asset.longitude || ''}" required>
          </div>
          <div class="form-group">
            <label>纬度 <span style="color:red;">*</span></label>
            <input type="number" step="any" id="edit-latitude" value="${asset.latitude || ''}" required>
          </div>
          <div class="form-group">
            <label>海拔(m)</label>
            <input type="number" step="any" id="edit-altitude" value="${asset.altitude || ''}">
          </div>
          <div class="form-group">
            <label>状态</label>
            <input type="text" id="edit-status" value="${asset.status || ''}">
          </div>
          <div class="form-group">
            <label>环境温度(℃)</label>
            <input type="number" step="any" id="edit-temperature" value="${asset.temperature || ''}">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="edit-timestamp" value="${formatDatetimeLocal(asset.timestamp)}" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="edit-notes" rows="3">${asset.notes || ''}</textarea>
        </div>
      `;
    
    case 'lake':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>湖泊ID <span style="color:red;">*</span></label>
            <input type="text" id="edit-lake-id" value="${asset.lake_id || ''}" required>
          </div>
          <div class="form-group">
            <label>湖泊名称 <span style="color:red;">*</span></label>
            <input type="text" id="edit-name" value="${asset.name || ''}" required>
          </div>
          <div class="form-group">
            <label>水质 <span style="color:red;">*</span></label>
            <input type="text" id="edit-water-quality" value="${asset.water_quality || ''}" required>
          </div>
          <div class="form-group">
            <label>水温(℃)</label>
            <input type="number" step="any" id="edit-temperature" value="${asset.temperature || ''}">
          </div>
          <div class="form-group">
            <label>pH值</label>
            <input type="number" step="any" id="edit-ph" value="${asset.ph || ''}">
          </div>
          <div class="form-group">
            <label>溶解氧(mg/L)</label>
            <input type="number" step="any" id="edit-dissolved-oxygen" value="${asset.dissolved_oxygen || ''}">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="edit-timestamp" value="${formatDatetimeLocal(asset.timestamp)}" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="edit-notes" rows="3">${asset.notes || ''}</textarea>
        </div>
      `;
    
    case 'air':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>监测站ID <span style="color:red;">*</span></label>
            <input type="text" id="edit-station-id" value="${asset.station_id || ''}" required>
          </div>
          <div class="form-group">
            <label>PM2.5 (μg/m³) <span style="color:red;">*</span></label>
            <input type="number" step="any" id="edit-pm25" value="${asset.pm25 || ''}" required>
          </div>
          <div class="form-group">
            <label>PM10 (μg/m³) <span style="color:red;">*</span></label>
            <input type="number" step="any" id="edit-pm10" value="${asset.pm10 || ''}" required>
          </div>
          <div class="form-group">
            <label>SO2 (μg/m³)</label>
            <input type="number" step="any" id="edit-so2" value="${asset.so2 || ''}">
          </div>
          <div class="form-group">
            <label>NO2 (μg/m³)</label>
            <input type="number" step="any" id="edit-no2" value="${asset.no2 || ''}">
          </div>
          <div class="form-group">
            <label>CO (mg/m³)</label>
            <input type="number" step="any" id="edit-co" value="${asset.co || ''}">
          </div>
          <div class="form-group">
            <label>O3 (μg/m³)</label>
            <input type="number" step="any" id="edit-o3" value="${asset.o3 || ''}">
          </div>
          <div class="form-group">
            <label>状态</label>
            <input type="text" id="edit-status" value="${asset.status || ''}">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="edit-timestamp" value="${formatDatetimeLocal(asset.timestamp)}" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="edit-notes" rows="3">${asset.notes || ''}</textarea>
        </div>
      `;
    
    case 'plant':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>植物ID <span style="color:red;">*</span></label>
            <input type="text" id="edit-plant-id" value="${asset.plant_id || ''}" required>
          </div>
          <div class="form-group">
            <label>种类 <span style="color:red;">*</span></label>
            <input type="text" id="edit-species" value="${asset.species || ''}" required>
          </div>
          <div class="form-group">
            <label>生长状态 <span style="color:red;">*</span></label>
            <input type="text" id="edit-growth-status" value="${asset.growth_status || ''}" required>
          </div>
          <div class="form-group">
            <label>生长阶段</label>
            <input type="text" id="edit-growth-stage" value="${asset.growth_stage || ''}">
          </div>
          <div class="form-group">
            <label>高度(cm)</label>
            <input type="number" step="any" id="edit-height" value="${asset.height || ''}">
          </div>
          <div class="form-group">
            <label>叶片数量</label>
            <input type="number" id="edit-leaf-count" value="${asset.leaf_count || ''}">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="edit-timestamp" value="${formatDatetimeLocal(asset.timestamp)}" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="edit-notes" rows="3">${asset.notes || ''}</textarea>
        </div>
      `;
  }
}

async function submitEdit() {
  if (!currentManageAsset) {
    alert('无法获取当前资产信息');
    return;
  }

  const messageEl = document.getElementById('manage-message');
  messageEl.textContent = '';
  
  const assetId = document.getElementById('manage-asset-id').value;
  const type = document.getElementById('manage-asset-type').value;
  
  // 收集表单数据
  const data = collectEditFormData(type);
  if (!data) {
    messageEl.className = 'message error';
    messageEl.textContent = '请填写所有必填字段';
    return;
  }

  try {
    const endpoints = {
      'animal': 'animal-tracks',
      'lake': 'lakes',
      'air': 'air-quality',
      'plant': 'plants'
    };

    const response = await fetch(`${API_BASE_URL}/org1/assets/${endpoints[type]}/${assetId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      messageEl.className = 'message success';
      messageEl.textContent = '资产更新成功！';
      
      setTimeout(() => {
        closeManageModal();
        loadSummary();
        loadAssets(currentTab);
      }, 1500);
    } else {
      messageEl.className = 'message error';
      messageEl.textContent = result.message || '更新失败';
    }
  } catch (error) {
    console.error('更新资产失败:', error);
    messageEl.className = 'message error';
    messageEl.textContent = '网络错误，请稍后重试';
  }
}

function collectEditFormData(type) {
  const timestamp = document.getElementById('edit-timestamp')?.value;
  const notes = document.getElementById('edit-notes')?.value || '';

  if (!timestamp) return null;

  const baseData = { timestamp, notes };

  switch(type) {
    case 'animal':
      const animalId = document.getElementById('edit-animal-id')?.value;
      const longitude = document.getElementById('edit-longitude')?.value;
      const latitude = document.getElementById('edit-latitude')?.value;
      if (!animalId || !longitude || !latitude) return null;
      
      return {
        ...baseData,
        animalId,
        longitude: parseFloat(longitude),
        latitude: parseFloat(latitude),
        altitude: parseFloat(document.getElementById('edit-altitude')?.value || 0),
        status: document.getElementById('edit-status')?.value || '',
        temperature: parseFloat(document.getElementById('edit-temperature')?.value || 0)
      };

    case 'lake':
      const lakeId = document.getElementById('edit-lake-id')?.value;
      const name = document.getElementById('edit-name')?.value;
      const waterQuality = document.getElementById('edit-water-quality')?.value;
      if (!lakeId || !name || !waterQuality) return null;
      
      return {
        ...baseData,
        lakeId,
        name,
        waterQuality,
        temperature: parseFloat(document.getElementById('edit-temperature')?.value || 0),
        ph: parseFloat(document.getElementById('edit-ph')?.value || 0),
        dissolvedOxygen: parseFloat(document.getElementById('edit-dissolved-oxygen')?.value || 0)
      };

    case 'air':
      const stationId = document.getElementById('edit-station-id')?.value;
      const pm25 = document.getElementById('edit-pm25')?.value;
      const pm10 = document.getElementById('edit-pm10')?.value;
      if (!stationId || !pm25 || !pm10) return null;
      
      return {
        ...baseData,
        stationId,
        pm25: parseFloat(pm25),
        pm10: parseFloat(pm10),
        so2: parseFloat(document.getElementById('edit-so2')?.value || 0),
        no2: parseFloat(document.getElementById('edit-no2')?.value || 0),
        co: parseFloat(document.getElementById('edit-co')?.value || 0),
        o3: parseFloat(document.getElementById('edit-o3')?.value || 0),
        status: document.getElementById('edit-status')?.value || ''
      };

    case 'plant':
      const plantId = document.getElementById('edit-plant-id')?.value;
      const species = document.getElementById('edit-species')?.value;
      const growthStatus = document.getElementById('edit-growth-status')?.value;
      if (!plantId || !species || !growthStatus) return null;
      
      return {
        ...baseData,
        plantId,
        species,
        growthStatus,
        growthStage: document.getElementById('edit-growth-stage')?.value || '',
        height: parseFloat(document.getElementById('edit-height')?.value || 0),
        leafCount: parseInt(document.getElementById('edit-leaf-count')?.value || 0)
      };

    default:
      return null;
  }
}

async function confirmUploadChain() {
  if (!currentManageAsset) {
    alert('无法获取当前资产信息');
    return;
  }

  // 检查审核状态
  if (currentManageAsset.audit_status !== 1) {
    alert('只有已通过审核的资产才能上链');
    return;
  }

  // 检查是否已上链
  if (currentManageAsset.tx_id) {
    alert('该资产已上链，交易ID: ' + currentManageAsset.tx_id);
    return;
  }

  const assetIdDisplay = currentManageAsset.animal_id || 
                         currentManageAsset.lake_id || 
                         currentManageAsset.station_id || 
                         currentManageAsset.plant_id || 
                         currentManageAsset.id;

  if (!confirm(`确定要将资产 ${assetIdDisplay} 上传到区块链吗？`)) {
    return;
  }

  try {
    // 根据资产类型确定API路径
    let chainPath = '';
    if (currentManageAsset.asset_type === 'animal_track') {
      chainPath = '/chain/animal-track';
    } else if (currentManageAsset.asset_type === 'lake') {
      chainPath = '/chain/lake';
    } else if (currentManageAsset.asset_type === 'air_quality') {
      chainPath = '/chain/air-quality';
    } else if (currentManageAsset.asset_type === 'plant') {
      chainPath = '/chain/plant';
    } else {
      alert('未知的资产类型: ' + currentManageAsset.asset_type);
      return;
    }

    // 显示加载提示
    const uploadBtn = document.querySelector('.btn-chain');
    const originalText = uploadBtn.textContent;
    uploadBtn.textContent = '上链中...';
    uploadBtn.disabled = true;

    const response = await fetch(`${API_BASE_URL}${chainPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        id: currentManageAsset.id
      })
    });

    const result = await response.json();

    if (result.success) {
      alert(`上链成功！\n资产ID: ${result.data.assetID}\n交易ID: ${result.data.txID}`);
      
      // 更新当前资产的tx_id
      currentManageAsset.tx_id = result.data.txID;
      
      // 重新加载数据
      await loadAssets(currentTab);
      
      // 如果管理弹窗还开着，更新显示
      if (currentManageAsset) {
        openEditModal(currentManageAsset);
      }
    } else {
      alert('上链失败: ' + result.message);
    }

    // 恢复按钮状态
    uploadBtn.textContent = originalText;
    uploadBtn.disabled = false;

  } catch (error) {
    console.error('上链失败:', error);
    alert('上链失败: ' + error.message);
    
    // 恢复按钮状态
    const uploadBtn = document.querySelector('.btn-chain');
    uploadBtn.textContent = '上传到区块链';
    uploadBtn.disabled = false;
  }
}

// 渲染审核状态徽章
function renderAuditBadge(auditStatus) {
  const statusMap = {
    0: { text: "待审核", class: "status-warning" },
    1: { text: "已通过", class: "status-active" },
    2: { text: "已拒绝", class: "status-rejected" },
  };
  const status = statusMap[auditStatus] || statusMap[0];
  return `<span class="status-badge ${status.class}">${status.text}</span>`;
}

// 格式化日期
function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// 退出登录
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem("institution");
  window.location.href = "../login.html";
}

// ========================================
// 注册元数据模态窗口相关函数
// ========================================
let selectedRegisterType = '';

function openRegisterMetadataModal() {
  document.getElementById('registerMetadataModal').classList.add('show');
  document.getElementById('register-type-selector').style.display = 'grid';
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('submitRegisterBtn').style.display = 'none';
  document.getElementById('register-message').textContent = '';
  selectedRegisterType = '';
}

function closeRegisterMetadataModal() {
  document.getElementById('registerMetadataModal').classList.remove('show');
  if (document.getElementById('registerForm')) {
    document.getElementById('registerForm').reset();
  }
  selectedRegisterType = '';
}

function selectRegisterAssetType(type) {
  selectedRegisterType = type;
  document.getElementById('register-type-selector').style.display = 'none';
  
  const formFields = document.getElementById('register-form-fields');
  formFields.innerHTML = getRegisterMetadataFormFields(type);
  
  document.getElementById('registerForm').style.display = 'block';
  document.getElementById('submitRegisterBtn').style.display = 'inline-block';
}

function getRegisterMetadataFormFields(type) {
  switch(type) {
    case 'animal':
      return `
        <div class="form-grid">
          <div class="form-group">
            <label>动物ID <span class="required">*</span></label>
            <input type="text" id="register-animal-id" required placeholder="如: A001">
            <small style="color:#999;">业务编号，用于标识该动物</small>
          </div>
          <div class="form-group">
            <label>动物名称 <span class="required">*</span></label>
            <input type="text" id="register-animal-name" required placeholder="如: 东北虎">
          </div>
          <div class="form-group">
            <label>物种 <span class="required">*</span></label>
            <input type="text" id="register-species" required placeholder="如: 虎">
          </div>
        </div>
      `;
    
    case 'lake':
      return `
        <div class="form-grid">
          <div class="form-group">
            <label>湖泊ID <span class="required">*</span></label>
            <input type="text" id="register-lake-id" required placeholder="如: L001">
            <small style="color:#999;">业务编号</small>
          </div>
          <div class="form-group">
            <label>湖泊名称 <span class="required">*</span></label>
            <input type="text" id="register-lake-name" required placeholder="如: 洞庭湖">
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="register-lake-latitude" required placeholder="如: 29.0">
            <small style="color:#999;">湖泊固定位置</small>
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="register-lake-longitude" required placeholder="如: 113.0">
            <small style="color:#999;">湖泊固定位置</small>
          </div>
        </div>
      `;
    
    case 'air':
      return `
        <div class="form-grid">
          <div class="form-group">
            <label>监测站ID <span class="required">*</span></label>
            <input type="text" id="register-air-id" required placeholder="如: AIR001">
            <small style="color:#999;">业务编号，用于标识该监测站</small>
          </div>
          <div class="form-group">
            <label>监测站名称 <span class="required">*</span></label>
            <input type="text" id="register-air-name" required placeholder="如: 缙云一号观测站">
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="register-air-latitude" required placeholder="如: 39.9">
            <small style="color:#999;">监测站固定位置</small>
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="register-air-longitude" required placeholder="如: 116.4">
            <small style="color:#999;">监测站固定位置</small>
          </div>
        </div>
      `;
    
    case 'plant':
      return `
        <div class="form-grid">
          <div class="form-group">
            <label>植物ID <span class="required">*</span></label>
            <input type="text" id="register-plant-id" required placeholder="如: P001">
            <small style="color:#999;">业务编号</small>
          </div>
          <div class="form-group">
            <label>植物名称 <span class="required">*</span></label>
            <input type="text" id="register-plant-name" required placeholder="如: 银杏">
          </div>
          <div class="form-group">
            <label>物种 <span class="required">*</span></label>
            <input type="text" id="register-plant-species" required placeholder="如: 银杏科">
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="register-plant-latitude" required placeholder="如: 30.5">
            <small style="color:#999;">植物固定位置</small>
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="register-plant-longitude" required placeholder="如: 120.2">
            <small style="color:#999;">植物固定位置</small>
          </div>
        </div>
      `;
    
    default:
      return '<p>请选择资产类型</p>';
  }
}

async function submitRegisterMetadata() {
  const messageEl = document.getElementById('register-message');
  messageEl.className = '';
  messageEl.textContent = '';
  messageEl.style.display = 'none';
  
  if (!selectedRegisterType) {
    messageEl.className = 'message error show';
    messageEl.textContent = '请选择资产类型';
    messageEl.style.display = 'block';
    return;
  }

  let metadata = {};
  
  try {
    switch(selectedRegisterType) {
      case 'animal':
        const animalID = document.getElementById('register-animal-id')?.value;
        const animalName = document.getElementById('register-animal-name')?.value;
        const species = document.getElementById('register-species')?.value;
        if (!animalID || !animalName || !species) {
          throw new Error('请填写所有必填字段');
        }
        metadata = { animalID, animalName, species };
        break;
      
      case 'lake':
        const lakeID = document.getElementById('register-lake-id')?.value;
        const lakeName = document.getElementById('register-lake-name')?.value;
        const lakeLat = document.getElementById('register-lake-latitude')?.value;
        const lakeLng = document.getElementById('register-lake-longitude')?.value;
        if (!lakeID || !lakeName || !lakeLat || !lakeLng) {
          throw new Error('请填写所有必填字段');
        }
        metadata = { lakeID, lakeName, latitude: parseFloat(lakeLat), longitude: parseFloat(lakeLng) };
        break;
      
      case 'air':
        const stationID = document.getElementById('register-air-id')?.value;
        const stationName = document.getElementById('register-air-name')?.value;
        const airLat = document.getElementById('register-air-latitude')?.value;
        const airLng = document.getElementById('register-air-longitude')?.value;
        if (!stationID || !stationName || !airLat || !airLng) {
          throw new Error('请填写所有必填字段');
        }
        metadata = { stationID, stationName, latitude: parseFloat(airLat), longitude: parseFloat(airLng) };
        break;
      
      case 'plant':
        const plantID = document.getElementById('register-plant-id')?.value;
        const plantName = document.getElementById('register-plant-name')?.value;
        const plantSpecies = document.getElementById('register-plant-species')?.value;
        const plantLat = document.getElementById('register-plant-latitude')?.value;
        const plantLng = document.getElementById('register-plant-longitude')?.value;
        if (!plantID || !plantName || !plantSpecies || !plantLat || !plantLng) {
          throw new Error('请填写所有必填字段');
        }
        metadata = { plantID, plantName, species: plantSpecies, latitude: parseFloat(plantLat), longitude: parseFloat(plantLng) };
        break;
      
      default:
        throw new Error('未知的资产类型');
    }
    
    messageEl.className = 'message show';
    messageEl.textContent = '正在注册元数据...';
    messageEl.style.display = 'block';
    messageEl.style.background = '#d1ecf1';
    messageEl.style.color = '#0c5460';

    const metadataEndpoints = {
      'animal': '/org1/metadata/animal',
      'lake': '/org1/metadata/lake',
      'plant': '/org1/metadata/plant',
      'air': '/org1/metadata/air'
    };

    const response = await fetch(`${API_BASE_URL}${metadataEndpoints[selectedRegisterType]}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(metadata)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      messageEl.className = 'message success show';
      messageEl.textContent = '✅ 元数据注册成功！';
      messageEl.style.display = 'block';
      
      setTimeout(() => {
        closeRegisterMetadataModal();
        loadSummary();
        loadAssets(currentTab);
      }, 2000);
    } else if (response.status === 409) {
      messageEl.className = 'message error show';
      messageEl.textContent = '该ID的元数据已存在';
      messageEl.style.display = 'block';
    } else {
      throw new Error(result.message || '元数据注册失败');
    }
  } catch (error) {
    console.error('注册元数据失败:', error);
    messageEl.className = 'message error show';
    messageEl.textContent = '❌ ' + error.message;
    messageEl.style.display = 'block';
  }
}

// ========================================
// 资产数据提交模态窗口相关函数
// ========================================
let selectedUploadType = '';

function openUploadDataModal() {
  document.getElementById('uploadDataModal').classList.add('show');
  document.getElementById('upload-type-selector').style.display = 'grid';
  document.getElementById('uploadForm').style.display = 'none';
  document.getElementById('submitUploadBtn').style.display = 'none';
  document.getElementById('upload-message').textContent = '';
  selectedUploadType = '';
}

function closeUploadDataModal() {
  document.getElementById('uploadDataModal').classList.remove('show');
  if (document.getElementById('uploadForm')) {
    document.getElementById('uploadForm').reset();
  }
  selectedUploadType = '';
}

function selectUploadAssetType(type) {
  selectedUploadType = type;
  document.getElementById('upload-type-selector').style.display = 'none';
  
  const formFields = document.getElementById('upload-form-fields');
  formFields.innerHTML = getUploadDataFormFields(type);
  
  document.getElementById('uploadForm').style.display = 'block';
  document.getElementById('submitUploadBtn').style.display = 'inline-block';
}

function getUploadDataFormFields(type) {
  switch(type) {
    case 'animal':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">资产信息</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>动物ID <span class="required">*</span></label>
            <input type="text" id="upload-animal-id" required placeholder="如: A001" onblur="queryAnimalInfo(this.value)">
            <small style="color:#999;">必须是已注册的动物ID</small>
          </div>
          <div class="form-group">
            <label>动物名称</label>
            <input type="text" id="upload-animal-name" readonly style="background-color: #f5f5f5;">
            <small id="upload-animal-name-hint" style="color:#999;">自动填充</small>
          </div>
          <div class="form-group">
            <label>物种</label>
            <input type="text" id="upload-species" readonly style="background-color: #f5f5f5;">
            <small id="upload-species-hint" style="color:#999;">自动填充</small>
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">监测数据</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>事件时间</label>
            <input type="datetime-local" id="upload-event-time" placeholder="留空则使用当前时间">
          </div>
          <div class="form-group">
            <label>纬度 <span class="required">*</span></label>
            <input type="number" step="any" id="upload-latitude" required placeholder="如: 45.756">
          </div>
          <div class="form-group">
            <label>经度 <span class="required">*</span></label>
            <input type="number" step="any" id="upload-longitude" required placeholder="如: 126.642">
          </div>
        </div>
      `;
    
    case 'lake':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">资产信息</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>湖泊ID <span class="required">*</span></label>
            <input type="text" id="upload-lake-id" required placeholder="如: L001" onblur="queryLakeInfo(this.value)">
            <small style="color:#999;">必须是已注册的湖泊ID</small>
          </div>
          <div class="form-group">
            <label>湖泊名称</label>
            <input type="text" id="upload-lake-name" readonly style="background-color: #f5f5f5;">
            <small id="upload-lake-name-hint" style="color:#999;">自动填充</small>
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">监测数据</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>事件时间</label>
            <input type="datetime-local" id="upload-event-time">
          </div>
          <div class="form-group">
            <label>水质 <span class="required">*</span></label>
            <input type="text" id="upload-water-quality" required placeholder="如: 良好">
          </div>
          <div class="form-group">
            <label>水温(℃) <span class="required">*</span></label>
            <input type="number" step="any" id="upload-temperature" required>
          </div>
          <div class="form-group">
            <label>深度(m) <span class="required">*</span></label>
            <input type="number" step="any" id="upload-depth" required>
          </div>
          <div class="form-group">
            <label>污染物水平 <span class="required">*</span></label>
            <input type="text" id="upload-pollutant-level" required placeholder="如: 低">
          </div>
          <div class="form-group">
            <label>水位(m) <span class="required">*</span></label>
            <input type="number" step="any" id="upload-water-level" required>
          </div>
        </div>
      `;
    
    case 'air':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">资产信息</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>监测站ID <span class="required">*</span></label>
            <input type="text" id="upload-air-id" required placeholder="如: AIR001" onblur="queryAirStationInfo(this.value)">
            <small style="color:#999;">必须是已注册的监测站ID</small>
          </div>
          <div class="form-group">
            <label>监测站名称</label>
            <input type="text" id="upload-air-name" readonly style="background-color: #f5f5f5;">
            <small id="upload-air-name-hint" style="color:#999;">自动填充</small>
          </div>
          <div class="form-group">
            <label>纬度</label>
            <input type="text" id="upload-air-latitude" readonly style="background-color: #f5f5f5;">
            <small style="color:#999;">从元数据自动填充</small>
          </div>
          <div class="form-group">
            <label>经度</label>
            <input type="text" id="upload-air-longitude" readonly style="background-color: #f5f5f5;">
            <small style="color:#999;">从元数据自动填充</small>
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">监测数据</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>PM2.5 (μg/m³) <span class="required">*</span></label>
            <input type="number" step="any" id="upload-pm25" required>
          </div>
          <div class="form-group">
            <label>PM10 (μg/m³) <span class="required">*</span></label>
            <input type="number" step="any" id="upload-pm10" required>
          </div>
          <div class="form-group">
            <label>CO2 (ppm)</label>
            <input type="number" step="any" id="upload-co2">
          </div>
          <div class="form-group">
            <label>温度 (℃)</label>
            <input type="number" step="any" id="upload-temperature">
          </div>
          <div class="form-group">
            <label>湿度 (%)</label>
            <input type="number" step="any" id="upload-humidity">
          </div>
        </div>
      `;
    
    case 'plant':
      return `
        <h3 style="color:#667eea;margin-bottom:15px;">资产信息</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>植物ID <span class="required">*</span></label>
            <input type="text" id="upload-plant-id" required placeholder="如: P001" onblur="queryPlantInfo(this.value)">
            <small style="color:#999;">必须是已注册的植物ID</small>
          </div>
          <div class="form-group">
            <label>植物名称</label>
            <input type="text" id="upload-plant-name" readonly style="background-color: #f5f5f5;">
            <small id="upload-plant-name-hint" style="color:#999;">自动填充</small>
          </div>
          <div class="form-group">
            <label>物种</label>
            <input type="text" id="upload-plant-species" readonly style="background-color: #f5f5f5;">
            <small id="upload-plant-species-hint" style="color:#999;">自动填充</small>
          </div>
          <div class="form-group">
            <label>纬度</label>
            <input type="text" id="upload-plant-latitude" readonly style="background-color: #f5f5f5;">
            <small style="color:#999;">从元数据自动填充</small>
          </div>
          <div class="form-group">
            <label>经度</label>
            <input type="text" id="upload-plant-longitude" readonly style="background-color: #f5f5f5;">
            <small style="color:#999;">从元数据自动填充</small>
          </div>
        </div>
        
        <h3 style="color:#667eea;margin:25px 0 15px;">监测数据</h3>
        <div class="form-grid">
          <div class="form-group">
            <label>事件时间</label>
            <input type="datetime-local" id="upload-event-time">
          </div>
          <div class="form-group">
            <label>生长状态 <span class="required">*</span></label>
            <input type="text" id="upload-growth-status" required placeholder="如: 良好">
          </div>
          <div class="form-group">
            <label>高度(m) <span class="required">*</span></label>
            <input type="number" step="any" id="upload-height" required>
          </div>
        </div>
      `;
    
    default:
      return '<p>请选择资产类型</p>';
  }
}

async function submitUploadData() {
  const messageEl = document.getElementById('upload-message');
  messageEl.className = '';
  messageEl.textContent = '';
  messageEl.style.display = 'none';
  
  if (!selectedUploadType) {
    messageEl.className = 'message error show';
    messageEl.textContent = '请选择资产类型';
    messageEl.style.display = 'block';
    return;
  }

  let chainData = {};
  
  try {
    switch(selectedUploadType) {
      case 'animal':
        const animalId = document.getElementById('upload-animal-id')?.value;
        const animalLat = document.getElementById('upload-latitude')?.value;
        const animalLng = document.getElementById('upload-longitude')?.value;
        const animalTime = document.getElementById('upload-event-time')?.value;
        
        if (!animalId || !animalLat || !animalLng) {
          throw new Error('请填写所有必填字段');
        }
        
        chainData = {
          animalId,
          latitude: parseFloat(animalLat),
          longitude: parseFloat(animalLng)
        };
        if (animalTime) {
          chainData.eventTime = new Date(animalTime).toISOString();
        }
        break;
      
      case 'lake':
        const lakeId = document.getElementById('upload-lake-id')?.value;
        const waterQuality = document.getElementById('upload-water-quality')?.value;
        const temperature = document.getElementById('upload-temperature')?.value;
        const depth = document.getElementById('upload-depth')?.value;
        const pollutantLevel = document.getElementById('upload-pollutant-level')?.value;
        const waterLevel = document.getElementById('upload-water-level')?.value;
        const lakeTime = document.getElementById('upload-event-time')?.value;
        
        if (!lakeId || !waterQuality || !temperature || !depth || !pollutantLevel || !waterLevel) {
          throw new Error('请填写所有必填字段');
        }
        
        chainData = {
          lakeId,
          waterQuality,
          temperature: parseFloat(temperature),
          depth: parseFloat(depth),
          pollutantLevel,
          waterLevel: parseFloat(waterLevel)
        };
        if (lakeTime) {
          chainData.eventTime = new Date(lakeTime).toISOString();
        }
        break;
      
      case 'air':
        const airId = document.getElementById('upload-air-id')?.value;
        const pm25 = document.getElementById('upload-pm25')?.value;
        const pm10 = document.getElementById('upload-pm10')?.value;
        const co2 = document.getElementById('upload-co2')?.value;
        const airTemp = document.getElementById('upload-temperature')?.value;
        const humidity = document.getElementById('upload-humidity')?.value;
        
        if (!airId || !pm25 || !pm10) {
          throw new Error('请填写所有必填字段');
        }
        
        chainData = {
          stationId: airId,
          pm25: parseFloat(pm25),
          pm10: parseFloat(pm10),
          co2: co2 ? parseFloat(co2) : 0,
          temperature: airTemp ? parseFloat(airTemp) : 0,
          humidity: humidity ? parseFloat(humidity) : 0
        };
        break;
      
      case 'plant':
        const plantId = document.getElementById('upload-plant-id')?.value;
        const growthStatus = document.getElementById('upload-growth-status')?.value;
        const height = document.getElementById('upload-height')?.value;
        const plantTime = document.getElementById('upload-event-time')?.value;
        
        if (!plantId || !growthStatus || !height) {
          throw new Error('请填写所有必填字段');
        }
        
        chainData = {
          plantId,
          growthStatus,
          height: parseFloat(height)
        };
        if (plantTime) {
          chainData.eventTime = new Date(plantTime).toISOString();
        }
        break;
      
      default:
        throw new Error('未知的资产类型');
    }
    
    messageEl.className = 'message show';
    messageEl.textContent = '正在上传到区块链...';
    messageEl.style.display = 'block';
    messageEl.style.background = '#d1ecf1';
    messageEl.style.color = '#0c5460';

    const chainEndpoints = {
      'animal': '/org1/chain/animal-track',
      'lake': '/org1/chain/lake',
      'plant': '/org1/chain/plant',
      'air': '/org1/chain/air-quality'
    };

    const response = await fetch(`${API_BASE_URL}${chainEndpoints[selectedUploadType]}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(chainData)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      messageEl.className = 'message success show';
      messageEl.textContent = '✅ 上链成功！数据已写入区块链';
      messageEl.style.display = 'block';
      
      setTimeout(() => {
        closeUploadDataModal();
        loadSummary();
        loadAssets(currentTab);
      }, 2000);
    } else {
      throw new Error(result.message || '上链失败');
    }
  } catch (error) {
    console.error('上链失败:', error);
    messageEl.className = 'message error show';
    messageEl.textContent = '❌ ' + error.message;
    messageEl.style.display = 'block';
  }
}

// ========================================
// 自动查询元数据函数（用于上传数据时）
// ========================================
async function queryAnimalInfo(animalID) {
  if (!animalID) return;
  
  const nameInput = document.getElementById('upload-animal-name');
  const speciesInput = document.getElementById('upload-species');
  const nameHint = document.getElementById('upload-animal-name-hint');
  const speciesHint = document.getElementById('upload-species-hint');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/animal/${animalID}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.animalName;
        speciesInput.value = result.data.species;
        nameHint.textContent = '✓ 已找到';
        nameHint.style.color = '#27ae60';
        speciesHint.textContent = '✓ 已找到';
        speciesHint.style.color = '#27ae60';
      }
    } else {
      nameInput.value = '';
      speciesInput.value = '';
      nameHint.textContent = '✗ 该动物ID未注册，请先注册元数据';
      nameHint.style.color = '#e74c3c';
    }
  } catch (error) {
    console.error('查询动物信息失败:', error);
  }
}

async function queryLakeInfo(lakeID) {
  if (!lakeID) return;
  
  const nameInput = document.getElementById('upload-lake-name');
  const nameHint = document.getElementById('upload-lake-name-hint');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/lake/${lakeID}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.lakeName;
        nameHint.textContent = '✓ 已找到';
        nameHint.style.color = '#27ae60';
      }
    } else {
      nameInput.value = '';
      nameHint.textContent = '✗ 该湖泊ID未注册，请先注册元数据';
      nameHint.style.color = '#e74c3c';
    }
  } catch (error) {
    console.error('查询湖泊信息失败:', error);
  }
}

async function queryAirStationInfo(stationID) {
  if (!stationID) return;
  
  const nameInput = document.getElementById('upload-air-name');
  const nameHint = document.getElementById('upload-air-name-hint');
  const latInput = document.getElementById('upload-air-latitude');
  const lngInput = document.getElementById('upload-air-longitude');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/air/${stationID}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.stationName;
        latInput.value = result.data.latitude || '';
        lngInput.value = result.data.longitude || '';
        nameHint.textContent = '✓ 已找到';
        nameHint.style.color = '#27ae60';
      }
    } else {
      nameInput.value = '';
      latInput.value = '';
      lngInput.value = '';
      nameHint.textContent = '✗ 该监测站ID未注册，请先注册元数据';
      nameHint.style.color = '#e74c3c';
    }
  } catch (error) {
    console.error('查询监测站信息失败:', error);
  }
}

async function queryPlantInfo(plantID) {
  if (!plantID) return;
  
  const nameInput = document.getElementById('upload-plant-name');
  const speciesInput = document.getElementById('upload-plant-species');
  const nameHint = document.getElementById('upload-plant-name-hint');
  const speciesHint = document.getElementById('upload-plant-species-hint');
  const latInput = document.getElementById('upload-plant-latitude');
  const lngInput = document.getElementById('upload-plant-longitude');
  
  try {
    const response = await fetch(`${API_BASE_URL}/org1/metadata/plant/${plantID}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        nameInput.value = result.data.plantName;
        speciesInput.value = result.data.species;
        latInput.value = result.data.latitude || '';
        lngInput.value = result.data.longitude || '';
        nameHint.textContent = '✓ 已找到';
        nameHint.style.color = '#27ae60';
        speciesHint.textContent = '✓ 已找到';
        speciesHint.style.color = '#27ae60';
      }
    } else {
      nameInput.value = '';
      speciesInput.value = '';
      latInput.value = '';
      lngInput.value = '';
      nameHint.textContent = '✗ 该植物ID未注册，请先注册元数据';
      nameHint.style.color = '#e74c3c';
    }
  } catch (error) {
    console.error('查询植物信息失败:', error);
  }
}

