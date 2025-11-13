// 配置
const API_BASE_URL = "http://localhost:5000";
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
        const pendingCount = item.pending_count || 0;
        const approvedCount = item.approved_count || 0;
        const rejectedCount = item.rejected_count || 0;

        if (item.asset_type === "animal_track") {
          document.getElementById("animal-count").textContent = totalCount;
          document.getElementById("animal-pending").textContent = pendingCount;
          document.getElementById("animal-approved").textContent = approvedCount;
        } else if (item.asset_type === "lake") {
          document.getElementById("lake-count").textContent = totalCount;
          document.getElementById("lake-pending").textContent = pendingCount;
          document.getElementById("lake-approved").textContent = approvedCount;
        } else if (item.asset_type === "air_quality") {
          document.getElementById("air-count").textContent = totalCount;
          document.getElementById("air-pending").textContent = pendingCount;
          document.getElementById("air-approved").textContent = approvedCount;
        } else if (item.asset_type === "plant") {
          document.getElementById("plant-count").textContent = totalCount;
          document.getElementById("plant-pending").textContent = pendingCount;
          document.getElementById("plant-approved").textContent = approvedCount;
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
  const statusFilter = document.getElementById("filter-status").value;
  const chainFilter = document.getElementById("filter-chain").value;
  const searchText = document.getElementById("search-input").value.toLowerCase();

  filteredData = allAssetsData.filter((asset) => {
    // 审核状态筛选
    if (statusFilter !== "all" && asset.audit_status != statusFilter) {
      return false;
    }

    // 上链状态筛选
    if (chainFilter === "chained" && !asset.tx_id) {
      return false;
    }
    if (chainFilter === "unchained" && asset.tx_id) {
      return false;
    }

    // 搜索筛选
    if (searchText) {
      const searchFields = [
        asset.asset_id,
        asset.animal_id,
        asset.lake_id,
        asset.station_id,
        asset.plant_id,
        asset.name,
        asset.species,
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
  document.getElementById("filter-status").value = "all";
  document.getElementById("filter-chain").value = "all";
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
          <th>资产ID</th>
          <th>动物ID</th>
          <th>纬度</th>
          <th>经度</th>
          <th>状态</th>
          <th>审核状态</th>
          <th>上链状态</th>
          <th>记录时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.asset_id}</small></td>
            <td><strong>${item.animal_id}</strong></td>
            <td>${item.latitude}</td>
            <td>${item.longitude}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
            <td>${renderAuditBadge(item.audit_status)}</td>
            <td>${renderChainBadge(item.tx_id)}</td>
            <td>${formatDate(item.timestamp)}</td>
            <td class="action-cell">${renderActionButtons(item, 'animal')}</td>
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
          <th>资产ID</th>
          <th>湖泊ID</th>
          <th>湖泊名称</th>
          <th>水质</th>
          <th>水温(℃)</th>
          <th>审核状态</th>
          <th>上链状态</th>
          <th>记录时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.asset_id}</small></td>
            <td><strong>${item.lake_id}</strong></td>
            <td>${item.name}</td>
            <td><span class="status-badge status-normal">${item.water_quality}</span></td>
            <td>${item.temperature}°C</td>
            <td>${renderAuditBadge(item.audit_status)}</td>
            <td>${renderChainBadge(item.tx_id)}</td>
            <td>${formatDate(item.timestamp)}</td>
            <td class="action-cell">${renderActionButtons(item, 'lake')}</td>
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
          <th>资产ID</th>
          <th>监测站ID</th>
          <th>PM2.5</th>
          <th>PM10</th>
          <th>状态</th>
          <th>审核状态</th>
          <th>上链状态</th>
          <th>记录时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.asset_id}</small></td>
            <td><strong>${item.station_id}</strong></td>
            <td>${item.pm25} μg/m³</td>
            <td>${item.pm10} μg/m³</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
            <td>${renderAuditBadge(item.audit_status)}</td>
            <td>${renderChainBadge(item.tx_id)}</td>
            <td>${formatDate(item.timestamp)}</td>
            <td class="action-cell">${renderActionButtons(item, 'air')}</td>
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
          <th>资产ID</th>
          <th>植物ID</th>
          <th>种类</th>
          <th>生长状态</th>
          <th>生长阶段</th>
          <th>审核状态</th>
          <th>上链状态</th>
          <th>记录时间</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.asset_id}</small></td>
            <td><strong>${item.plant_id}</strong></td>
            <td>${item.species}</td>
            <td><span class="status-badge status-${item.growth_status}">${item.growth_status}</span></td>
            <td>${item.growth_stage}</td>
            <td>${renderAuditBadge(item.audit_status)}</td>
            <td>${renderChainBadge(item.tx_id)}</td>
            <td>${formatDate(item.timestamp)}</td>
            <td class="action-cell">${renderActionButtons(item, 'plant')}</td>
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
function renderActionButtons(asset, type) {
  const canEdit = asset.audit_status == 0; // 待审核可编辑
  const canChain = asset.audit_status == 1 && !asset.tx_id; // 已通过且未上链

  let buttons = '';

  if (canEdit) {
    buttons += `<button class="btn-action btn-edit" onclick="editAsset('${asset.asset_id}')">编辑</button>`;
  } else {
    buttons += `<button class="btn-action btn-view" onclick="viewAsset('${asset.asset_id}')">查看</button>`;
  }

  if (canChain) {
    buttons += `<button class="btn-action btn-chain" onclick="uploadToChainById('${asset.asset_id}')">上链</button>`;
  }

  return buttons;
}

// 编辑资产
function editAsset(assetId) {
  const asset = allAssetsData.find(a => a.asset_id === assetId);
  if (!asset) {
    alert("资产不存在");
    return;
  }
  openEditModal(asset);
}

// 查看资产详情
function viewAsset(assetId) {
  const asset = allAssetsData.find(a => a.asset_id === assetId);
  if (!asset) {
    alert("资产不存在");
    return;
  }
  openViewModal(asset);
}

// 上链操作（从表格按钮直接调用，通过asset_id查找）
async function uploadToChainById(assetId) {
  const asset = allAssetsData.find(a => a.asset_id === assetId);
  if (!asset) {
    alert('无法获取资产信息');
    return;
  }
  await uploadToChain(asset);
}

// 上链操作（接收asset对象）
async function uploadToChain(asset) {
  if (!asset) {
    alert('无法获取资产信息');
    return;
  }

  // 检查审核状态
  if (asset.audit_status !== 1) {
    alert('只有已通过审核的资产才能上链');
    return;
  }

  // 检查是否已上链
  if (asset.tx_id) {
    alert('该资产已上链，交易ID: ' + asset.tx_id);
    return;
  }

  const assetIdDisplay = asset.animal_id || 
                         asset.lake_id || 
                         asset.station_id || 
                         asset.plant_id || 
                         asset.id;

  if (!confirm(`确定要将资产 ${assetIdDisplay} 上传到区块链吗？`)) {
    return;
  }

  try {
    // 根据资产类型确定API路径
    let chainPath = '';
    if (asset.asset_type === 'animal_track') {
      chainPath = '/chain/animal-track';
    } else if (asset.asset_type === 'lake') {
      chainPath = '/chain/lake';
    } else if (asset.asset_type === 'air_quality') {
      chainPath = '/chain/air-quality';
    } else if (asset.asset_type === 'plant') {
      chainPath = '/chain/plant';
    } else {
      alert('未知的资产类型: ' + asset.asset_type);
      return;
    }

    const response = await fetch(`${API_BASE_URL}${chainPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        id: asset.id
      })
    });

    const result = await response.json();

    if (result.success) {
      alert(`上链成功！\n资产ID: ${result.data.assetID}\n交易ID: ${result.data.txID}`);
      
      // 重新加载数据
      await loadAssets(currentTab);
    } else {
      alert('上链失败: ' + result.message);
    }

  } catch (error) {
    console.error('上链失败:', error);
    alert('上链失败: ' + error.message);
  }
}

// ====================
// 创建资产模态窗口相关函数
// ====================
let selectedCreateType = '';

function openCreateModal() {
  document.getElementById('createModal').classList.add('show');
  document.getElementById('type-selector').style.display = 'grid';
  document.getElementById('createForm').style.display = 'none';
  document.getElementById('submitCreateBtn').style.display = 'none';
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
  document.getElementById('submitCreateBtn').style.display = 'block';
}

function getCreateFormFields(type) {
  const baseFields = `
    <div class="form-group">
      <label>业务ID <span style="color:red;">*</span></label>
      <input type="text" id="create-business-id" required placeholder="请输入业务编号">
    </div>
  `;

  switch(type) {
    case 'animal':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>动物ID <span style="color:red;">*</span></label>
            <input type="text" id="create-animal-id" required>
          </div>
          <div class="form-group">
            <label>经度 <span style="color:red;">*</span></label>
            <input type="number" step="any" id="create-longitude" required>
          </div>
          <div class="form-group">
            <label>纬度 <span style="color:red;">*</span></label>
            <input type="number" step="any" id="create-latitude" required>
          </div>
          <div class="form-group">
            <label>海拔(m)</label>
            <input type="number" step="any" id="create-altitude">
          </div>
          <div class="form-group">
            <label>状态</label>
            <input type="text" id="create-status" value="正常">
          </div>
          <div class="form-group">
            <label>环境温度(℃)</label>
            <input type="number" step="any" id="create-temperature">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="create-timestamp" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="create-notes" rows="3"></textarea>
        </div>
      `;
    
    case 'lake':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>湖泊ID <span style="color:red;">*</span></label>
            <input type="text" id="create-lake-id" required>
          </div>
          <div class="form-group">
            <label>湖泊名称 <span style="color:red;">*</span></label>
            <input type="text" id="create-name" required>
          </div>
          <div class="form-group">
            <label>水质 <span style="color:red;">*</span></label>
            <input type="text" id="create-water-quality" required>
          </div>
          <div class="form-group">
            <label>水温(℃)</label>
            <input type="number" step="any" id="create-temperature">
          </div>
          <div class="form-group">
            <label>pH值</label>
            <input type="number" step="any" id="create-ph">
          </div>
          <div class="form-group">
            <label>溶解氧(mg/L)</label>
            <input type="number" step="any" id="create-dissolved-oxygen">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="create-timestamp" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="create-notes" rows="3"></textarea>
        </div>
      `;
    
    case 'air':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>监测站ID <span style="color:red;">*</span></label>
            <input type="text" id="create-station-id" required>
          </div>
          <div class="form-group">
            <label>PM2.5 (μg/m³) <span style="color:red;">*</span></label>
            <input type="number" step="any" id="create-pm25" required>
          </div>
          <div class="form-group">
            <label>PM10 (μg/m³) <span style="color:red;">*</span></label>
            <input type="number" step="any" id="create-pm10" required>
          </div>
          <div class="form-group">
            <label>SO2 (μg/m³)</label>
            <input type="number" step="any" id="create-so2">
          </div>
          <div class="form-group">
            <label>NO2 (μg/m³)</label>
            <input type="number" step="any" id="create-no2">
          </div>
          <div class="form-group">
            <label>CO (mg/m³)</label>
            <input type="number" step="any" id="create-co">
          </div>
          <div class="form-group">
            <label>O3 (μg/m³)</label>
            <input type="number" step="any" id="create-o3">
          </div>
          <div class="form-group">
            <label>状态</label>
            <input type="text" id="create-status" value="正常">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="create-timestamp" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="create-notes" rows="3"></textarea>
        </div>
      `;
    
    case 'plant':
      return baseFields + `
        <div class="form-grid">
          <div class="form-group">
            <label>植物ID <span style="color:red;">*</span></label>
            <input type="text" id="create-plant-id" required>
          </div>
          <div class="form-group">
            <label>种类 <span style="color:red;">*</span></label>
            <input type="text" id="create-species" required>
          </div>
          <div class="form-group">
            <label>生长状态 <span style="color:red;">*</span></label>
            <input type="text" id="create-growth-status" required>
          </div>
          <div class="form-group">
            <label>生长阶段</label>
            <input type="text" id="create-growth-stage">
          </div>
          <div class="form-group">
            <label>高度(cm)</label>
            <input type="number" step="any" id="create-height">
          </div>
          <div class="form-group">
            <label>叶片数量</label>
            <input type="number" id="create-leaf-count">
          </div>
        </div>
        <div class="form-group">
          <label>记录时间 <span style="color:red;">*</span></label>
          <input type="datetime-local" id="create-timestamp" required>
        </div>
        <div class="form-group">
          <label>备注</label>
          <textarea id="create-notes" rows="3"></textarea>
        </div>
      `;
  }
}

async function submitCreate() {
  const messageEl = document.getElementById('create-message');
  messageEl.textContent = '';
  
  if (!selectedCreateType) {
    messageEl.className = 'message error';
    messageEl.textContent = '请选择资产类型';
    return;
  }

  // 收集表单数据
  const data = collectCreateFormData(selectedCreateType);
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

    const response = await fetch(`${API_BASE_URL}/org1/assets/${endpoints[selectedCreateType]}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      messageEl.className = 'message success';
      messageEl.textContent = '资产创建成功！';
      
      setTimeout(() => {
        closeCreateModal();
        loadSummary();
        loadAssets(currentTab);
      }, 1500);
    } else {
      messageEl.className = 'message error';
      messageEl.textContent = result.message || '创建失败';
    }
  } catch (error) {
    console.error('创建资产失败:', error);
    messageEl.className = 'message error';
    messageEl.textContent = '网络错误，请稍后重试';
  }
}

function collectCreateFormData(type) {
  const businessId = document.getElementById('create-business-id')?.value;
  const timestamp = document.getElementById('create-timestamp')?.value;
  const notes = document.getElementById('create-notes')?.value || '';

  if (!businessId || !timestamp) return null;

  const baseData = { businessId, timestamp, notes };

  switch(type) {
    case 'animal':
      const animalId = document.getElementById('create-animal-id')?.value;
      const longitude = document.getElementById('create-longitude')?.value;
      const latitude = document.getElementById('create-latitude')?.value;
      if (!animalId || !longitude || !latitude) return null;
      
      return {
        ...baseData,
        animalId,
        longitude: parseFloat(longitude),
        latitude: parseFloat(latitude),
        altitude: parseFloat(document.getElementById('create-altitude')?.value || 0),
        status: document.getElementById('create-status')?.value || '正常',
        temperature: parseFloat(document.getElementById('create-temperature')?.value || 0)
      };

    case 'lake':
      const lakeId = document.getElementById('create-lake-id')?.value;
      const name = document.getElementById('create-name')?.value;
      const waterQuality = document.getElementById('create-water-quality')?.value;
      if (!lakeId || !name || !waterQuality) return null;
      
      return {
        ...baseData,
        lakeId,
        name,
        waterQuality,
        temperature: parseFloat(document.getElementById('create-temperature')?.value || 0),
        ph: parseFloat(document.getElementById('create-ph')?.value || 0),
        dissolvedOxygen: parseFloat(document.getElementById('create-dissolved-oxygen')?.value || 0)
      };

    case 'air':
      const stationId = document.getElementById('create-station-id')?.value;
      const pm25 = document.getElementById('create-pm25')?.value;
      const pm10 = document.getElementById('create-pm10')?.value;
      if (!stationId || !pm25 || !pm10) return null;
      
      return {
        ...baseData,
        stationId,
        pm25: parseFloat(pm25),
        pm10: parseFloat(pm10),
        so2: parseFloat(document.getElementById('create-so2')?.value || 0),
        no2: parseFloat(document.getElementById('create-no2')?.value || 0),
        co: parseFloat(document.getElementById('create-co')?.value || 0),
        o3: parseFloat(document.getElementById('create-o3')?.value || 0),
        status: document.getElementById('create-status')?.value || '正常'
      };

    case 'plant':
      const plantId = document.getElementById('create-plant-id')?.value;
      const species = document.getElementById('create-species')?.value;
      const growthStatus = document.getElementById('create-growth-status')?.value;
      if (!plantId || !species || !growthStatus) return null;
      
      return {
        ...baseData,
        plantId,
        species,
        growthStatus,
        growthStage: document.getElementById('create-growth-stage')?.value || '',
        height: parseFloat(document.getElementById('create-height')?.value || 0),
        leafCount: parseInt(document.getElementById('create-leaf-count')?.value || 0)
      };

    default:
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
