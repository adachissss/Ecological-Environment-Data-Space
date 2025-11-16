// 配置
const API_BASE_URL = "http://localhost:5000";
let currentTab = "animal";
let allChainData = []; // 存储所有链上数据
let filteredData = []; // 筛选后的数据

// 页面加载时初始化
document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
  loadUserInfo();
  loadChainData();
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

// 从区块链加载数据
async function loadChainData() {
  try {
    const response = await fetch(`${API_BASE_URL}/org2/chain-data`, {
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

    if (result.success && result.data) {
      allChainData = result.data;
      
      // 更新统计
      updateStats();
      
      // 显示当前标签的数据
      switchTab(currentTab);
    } else {
      console.error("加载链上数据失败:", result.message);
      showEmptyState();
    }
  } catch (error) {
    console.error("加载链上数据失败:", error);
    showEmptyState();
  }
}

// 更新统计数据
function updateStats() {
  const stats = {
    animal: 0,
    lake: 0,
    air: 0,
    plant: 0
  };

  allChainData.forEach(item => {
    if (item.docType === 'animalTrackAsset') stats.animal++;
    else if (item.docType === 'lakeAsset') stats.lake++;
    else if (item.docType === 'airQualityAsset') stats.air++;
    else if (item.docType === 'plantAsset') stats.plant++;
  });

  document.getElementById('animal-count').textContent = stats.animal;
  document.getElementById('lake-count').textContent = stats.lake;
  document.getElementById('air-count').textContent = stats.air;
  document.getElementById('plant-count').textContent = stats.plant;
}

// 切换标签
function switchTab(tab) {
  currentTab = tab;

  // 更新按钮状态
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach((btn) => btn.classList.remove("active"));
  event?.target?.classList.add("active");

  // 筛选对应类型的数据
  const typeMap = {
    'animal': 'animalTrackAsset',
    'lake': 'lakeAsset',
    'air': 'airQualityAsset',
    'plant': 'plantAsset'
  };

  filteredData = allChainData.filter(item => item.docType === typeMap[tab]);
  applyFilters();
}

// 应用筛选
function applyFilters() {
  const searchText = document.getElementById("search-input").value.toLowerCase();
  const timeFilter = document.getElementById("filter-time").value;

  let data = [...filteredData];

  // 搜索筛选
  if (searchText) {
    data = data.filter(item => {
      const searchableText = JSON.stringify(item).toLowerCase();
      return searchableText.includes(searchText);
    });
  }

  // 时间筛选
  if (timeFilter !== 'all') {
    const now = Date.now();
    const timeRanges = {
      'today': 24 * 60 * 60 * 1000,
      'week': 7 * 24 * 60 * 60 * 1000,
      'month': 30 * 24 * 60 * 60 * 1000
    };

    const range = timeRanges[timeFilter];
    if (range) {
      data = data.filter(item => {
        const itemTime = item.timestampMs || new Date(item.timestamp).getTime();
        return (now - itemTime) <= range;
      });
    }
  }

  renderTable(currentTab, data);
}

// 重置筛选
function resetFilters() {
  document.getElementById("search-input").value = "";
  document.getElementById("filter-time").value = "all";
  applyFilters();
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
        <p>没有找到符合条件的链上数据</p>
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
          <th>时间戳</th>
          <th>交易ID</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.assetID}</small></td>
            <td><strong>${item.animalID}</strong></td>
            <td>${item.latitude}</td>
            <td>${item.longitude}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
            <td>${formatDate(item.timestamp)}</td>
            <td><small>${item.txID?.substring(0, 16)}...</small></td>
            <td class="action-cell">
              <button class="btn-action btn-view" onclick='viewDetail(${JSON.stringify(item).replace(/'/g, "&apos;")})'>查看详情</button>
            </td>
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
          <th>时间戳</th>
          <th>交易ID</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.assetID}</small></td>
            <td><strong>${item.lakeID}</strong></td>
            <td>${item.name}</td>
            <td><span class="status-badge status-normal">${item.waterQuality}</span></td>
            <td>${item.temperature}°C</td>
            <td>${formatDate(item.timestamp)}</td>
            <td><small>${item.txID?.substring(0, 16)}...</small></td>
            <td class="action-cell">
              <button class="btn-action btn-view" onclick='viewDetail(${JSON.stringify(item).replace(/'/g, "&apos;")})'>查看详情</button>
            </td>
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
          <th>CO2</th>
          <th>状态</th>
          <th>时间戳</th>
          <th>交易ID</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.assetID}</small></td>
            <td><strong>${item.stationID}</strong></td>
            <td>${item.pm25} μg/m³</td>
            <td>${item.pm10} μg/m³</td>
            <td>${item.co2}</td>
            <td><span class="status-badge status-${item.status}">${item.status}</span></td>
            <td>${formatDate(item.timestamp)}</td>
            <td><small>${item.txID?.substring(0, 16)}...</small></td>
            <td class="action-cell">
              <button class="btn-action btn-view" onclick='viewDetail(${JSON.stringify(item).replace(/'/g, "&apos;")})'>查看详情</button>
            </td>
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
          <th>时间戳</th>
          <th>交易ID</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map(
            (item) => `
          <tr>
            <td><small>${item.assetID}</small></td>
            <td><strong>${item.plantID}</strong></td>
            <td>${item.species}</td>
            <td><span class="status-badge status-${item.growthStatus}">${item.growthStatus}</span></td>
            <td>${item.growthStage}</td>
            <td>${formatDate(item.timestamp)}</td>
            <td><small>${item.txID?.substring(0, 16)}...</small></td>
            <td class="action-cell">
              <button class="btn-action btn-view" onclick='viewDetail(${JSON.stringify(item).replace(/'/g, "&apos;")})'>查看详情</button>
            </td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

// 查看详情
function viewDetail(asset) {
  document.getElementById('detail-asset-id').textContent = asset.assetID;
  document.getElementById('detail-tx-id').textContent = asset.txID;
  document.getElementById('detail-owner').textContent = asset.owner || '-';
  document.getElementById('detail-timestamp').textContent = formatDate(asset.timestamp);
  document.getElementById('detail-content').textContent = JSON.stringify(asset, null, 2);
  
  document.getElementById('detailModal').classList.add('show');
}

// 关闭详情模态窗口
function closeDetailModal() {
  document.getElementById('detailModal').classList.remove('show');
}

// 显示空状态
function showEmptyState() {
  const tableContent = document.getElementById("table-content");
  tableContent.innerHTML = `
    <div class="empty-data">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
      </svg>
      <p>暂无链上数据</p>
    </div>
  `;
}

// 导出数据
function exportData() {
  if (filteredData.length === 0) {
    alert('没有数据可以导出');
    return;
  }

  const dataStr = JSON.stringify(filteredData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `chain-data-${currentTab}-${new Date().getTime()}.json`;
  link.click();
  URL.revokeObjectURL(url);
  
  alert('数据导出成功！');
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
