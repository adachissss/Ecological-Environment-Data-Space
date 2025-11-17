// 配置
// 优先使用 config.js 的配置，否则使用当前域名
const API_BASE_URL = (typeof API_BASE !== 'undefined' ? API_BASE : window.location.origin);
let currentTab = "animal";
let currentPage = 1;
const pageLimit = 10;
let totalPages = 1;

// 页面加载时初始化
document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
  loadUserInfo();
  loadAllCounts(); // 加载所有资产统计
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

// 退出登录
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem("institution");
  window.location.href = "../login.html";
}

// 加载所有资产类型的统计数字
async function loadAllCounts() {
  const types = ['animal', 'lake', 'air', 'plant'];
  
  for (const type of types) {
    try {
      const response = await fetch(`${API_BASE_URL}/org2/assets?type=${type}&page=1&limit=1`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          document.getElementById(`${type}-count`).textContent = result.data.total;
        }
      }
    } catch (error) {
      console.error(`加载${type}统计失败:`, error);
      document.getElementById(`${type}-count`).textContent = '0';
    }
  }
}

// 切换标签
function switchTab(tab) {
  currentTab = tab;
  currentPage = 1;

  // 更新按钮状态
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach((btn) => {
    btn.classList.remove("active");
    if (btn.textContent.includes(getTabLabel(tab))) {
      btn.classList.add("active");
    }
  });

  // 加载对应数据
  if (tab === 'permissions') {
    loadMyPermissions();
  } else {
    loadAssets(tab);
  }
}

function getTabLabel(tab) {
  const labels = {
    'animal': '动物',
    'lake': '湖泊',
    'air': '空气',
    'plant': '植物',
    'permissions': '我的申请'
  };
  return labels[tab] || tab;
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
    const response = await fetch(`${API_BASE_URL}/org2/assets?type=${type}&page=${currentPage}&limit=${pageLimit}`, {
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
      const { assets, total } = result.data;
      totalPages = Math.ceil(total / pageLimit);
      
      // 更新统计数字
      document.getElementById(`${type}-count`).textContent = total;
      
      // 渲染表格
      renderTable(assets, type);
      
      // 显示分页
      updatePagination();
    } else {
      throw new Error(result.message || '加载失败');
    }
  } catch (error) {
    console.error("加载资产数据失败:", error);
    tableContent.innerHTML = `
      <div class="error">
        <p>❌ 加载失败: ${error.message}</p>
        <button onclick="loadAssets('${type}')">重试</button>
      </div>
    `;
  }
}

// 渲染表格
function renderTable(assets, type) {
  const tableContent = document.getElementById("table-content");

  if (assets.length === 0) {
    tableContent.innerHTML = `
      <div class="empty-state">
        <p>暂无${getTabLabel(type)}数据</p>
      </div>
    `;
    return;
  }

  let tableHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>业务编号</th>
          <th>名称</th>
          ${type === 'animal' || type === 'plant' ? '<th>物种</th>' : ''}
          <th>权限状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
  `;

  assets.forEach(asset => {
    const permissionBadge = getPermissionBadge(asset.permissionStatus);
    tableHTML += `
      <tr>
        <td>${asset.globalId}</td>
        <td>${asset.businessId}</td>
        <td>${asset.name}</td>
        ${type === 'animal' || type === 'plant' ? `<td>${asset.species || '-'}</td>` : ''}
        <td>${permissionBadge}</td>
        <td>
          <button class="btn-view" onclick="viewAssetDetail('${type}', ${asset.globalId})">查看详情</button>
        </td>
      </tr>
    `;
  });

  tableHTML += `
      </tbody>
    </table>
  `;

  tableContent.innerHTML = tableHTML;
}

// 获取权限状态徽章
function getPermissionBadge(status) {
  if (status === null || status === undefined) {
    return '<span class="badge badge-gray">未申请</span>';
  } else if (status === 0) {
    return '<span class="badge badge-warning">审核中</span>';
  } else if (status === 1) {
    return '<span class="badge badge-success">已通过</span>';
  } else if (status === 2) {
    return '<span class="badge badge-danger">已驳回</span>';
  }
  return '<span class="badge badge-gray">未知</span>';
}

// 查看资产详情
async function viewAssetDetail(type, globalId) {
  const modal = document.getElementById("detailModal");
  modal.style.display = "flex";

  // 显示加载状态
  document.getElementById("detail-basic-info").innerHTML = `
    <div class="loading"><div class="spinner"></div><p>加载中...</p></div>
  `;
  document.getElementById("permission-status-section").innerHTML = `
    <div class="loading"><div class="spinner"></div><p>加载中...</p></div>
  `;
  document.getElementById("chain-data-section").style.display = "none";

  try {
    const response = await fetch(`${API_BASE_URL}/org2/assets/${type}/${globalId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    const result = await response.json();

    if (result.success && result.data) {
      const asset = result.data;
      
      // 显示基本信息
      let basicInfoHTML = `
        <div class="info-row">
          <span class="info-label">全局ID：</span>
          <span class="info-value">${asset.globalId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">业务编号：</span>
          <span class="info-value">${asset.businessId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">名称：</span>
          <span class="info-value">${asset.name}</span>
        </div>
      `;
      
      if (asset.species) {
        basicInfoHTML += `
          <div class="info-row">
            <span class="info-label">物种：</span>
            <span class="info-value">${asset.species}</span>
          </div>
        `;
      }
      
      document.getElementById("detail-basic-info").innerHTML = basicInfoHTML;

      // 显示权限状态
      renderPermissionStatus(asset, type);

    } else {
      throw new Error(result.message || '加载失败');
    }
  } catch (error) {
    console.error("加载资产详情失败:", error);
    document.getElementById("detail-basic-info").innerHTML = `
      <p style="color: red;">加载失败: ${error.message}</p>
    `;
  }
}

// 渲染权限状态
function renderPermissionStatus(asset, type) {
  const section = document.getElementById("permission-status-section");
  
  if (asset.permissionStatus === null || asset.permissionStatus === undefined) {
    // 未申请
    section.innerHTML = `
      <p>您还未申请访问该资产的权限</p>
      <button class="btn-primary" onclick="applyPermission(${asset.globalId}, '${type}')">申请访问权限</button>
    `;
  } else if (asset.permissionStatus === 0) {
    // 审核中
    section.innerHTML = `
      <p>⏳ 权限申请审核中，请耐心等待...</p>
    `;
  } else if (asset.permissionStatus === 1) {
    // 已通过
    section.innerHTML = `
      <p>✅ 权限审核已通过，您可以查看该资产的链上数据</p>
      <button class="btn-primary" onclick="loadChainData('${type}', '${asset.businessId}')">查看链上数据</button>
    `;
  } else if (asset.permissionStatus === 2) {
    // 已驳回
    section.innerHTML = `
      <p>❌ 权限申请已被驳回</p>
    `;
  }
}

// 申请权限
async function applyPermission(globalId, type) {
  if (!confirm('确认申请访问该资产的权限吗？')) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/org2/permission/apply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ globalId })
    });

    const result = await response.json();

    if (result.success) {
      alert('✅ ' + result.message);
      // 重新加载详情
      viewAssetDetail(type, globalId);
    } else {
      alert('❌ ' + result.message);
    }
  } catch (error) {
    console.error("申请权限失败:", error);
    alert('申请失败: ' + error.message);
  }
}

// 加载链上数据
async function loadChainData(type, businessId) {
  const section = document.getElementById("chain-data-section");
  const content = document.getElementById("chain-data-content");
  
  section.style.display = "block";
  content.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>正在从区块链加载数据...</p>
    </div>
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/org2/chain-data/${type}/${businessId}`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    const result = await response.json();

    if (result.success) {
      const chainData = result.data;
      
      if (!chainData || chainData.length === 0) {
        content.innerHTML = `<p>该资产暂无链上数据</p>`;
        return;
      }

      // 渲染链上数据
      let dataHTML = `<div class="chain-data-list">`;
      chainData.forEach((item, index) => {
        dataHTML += `
          <div class="chain-data-item">
            <h4>记录 #${index + 1}</h4>
            <pre>${JSON.stringify(item, null, 2)}</pre>
          </div>
        `;
      });
      dataHTML += `</div>`;
      
      content.innerHTML = dataHTML;
    } else {
      content.innerHTML = `<p style="color: red;">${result.message}</p>`;
    }
  } catch (error) {
    console.error("加载链上数据失败:", error);
    content.innerHTML = `<p style="color: red;">加载失败: ${error.message}</p>`;
  }
}

// 加载我的权限申请列表
async function loadMyPermissions() {
  const tableContent = document.getElementById("table-content");
  tableContent.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>正在加载权限申请...</p>
    </div>
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/org2/permissions`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    const result = await response.json();

    if (result.success && result.data) {
      renderPermissionsTable(result.data);
    } else {
      throw new Error(result.message || '加载失败');
    }
  } catch (error) {
    console.error("加载权限列表失败:", error);
    tableContent.innerHTML = `
      <div class="error">
        <p>❌ 加载失败: ${error.message}</p>
        <button onclick="loadMyPermissions()">重试</button>
      </div>
    `;
  }
}

// 渲染权限申请表格
function renderPermissionsTable(permissions) {
  const tableContent = document.getElementById("table-content");

  if (permissions.length === 0) {
    tableContent.innerHTML = `
      <div class="empty-state">
        <p>暂无权限申请记录</p>
      </div>
    `;
    return;
  }

  let tableHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>申请ID</th>
          <th>资产类型</th>
          <th>业务编号</th>
          <th>资产名称</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
  `;

  permissions.forEach(perm => {
    const typeName = {
      'animal': '动物',
      'lake': '湖泊',
      'plant': '植物',
      'air': '空气站'
    }[perm.assetType] || perm.assetType;
    
    const permissionBadge = getPermissionBadge(perm.permissionStatus);
    
    tableHTML += `
      <tr>
        <td>${perm.id}</td>
        <td>${typeName}</td>
        <td>${perm.businessId}</td>
        <td>${perm.name}</td>
        <td>${permissionBadge}</td>
        <td>
          <button class="btn-view" onclick="viewAssetDetail('${perm.assetType}', ${perm.globalId})">查看详情</button>
        </td>
      </tr>
    `;
  });

  tableHTML += `
      </tbody>
    </table>
  `;

  tableContent.innerHTML = tableHTML;
  document.getElementById("pagination").style.display = "none";
}

// 关闭详情模态窗口
function closeDetailModal() {
  document.getElementById("detailModal").style.display = "none";
}

// 分页控制
function updatePagination() {
  const pagination = document.getElementById("pagination");
  const pageInfo = document.getElementById("page-info");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");

  if (totalPages <= 1) {
    pagination.style.display = "none";
    return;
  }

  pagination.style.display = "flex";
  pageInfo.textContent = `第 ${currentPage} / ${totalPages} 页`;
  
  prevBtn.disabled = currentPage <= 1;
  nextBtn.disabled = currentPage >= totalPages;
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    loadAssets(currentTab);
  }
}

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    loadAssets(currentTab);
  }
}
