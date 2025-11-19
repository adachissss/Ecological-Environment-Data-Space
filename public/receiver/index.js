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
  } else if (tab === 'hash-verify') {
    loadHashVerifyTool();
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
    'permissions': '我的申请',
    'hash-verify': '哈希验证'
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
      <button class="btn-primary" onclick="loadChainData('${type}', '${asset.businessId}', '${asset.animalName || asset.lakeName || asset.plantName || asset.city || ''}')">查看链上数据</button>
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
async function loadChainData(type, businessId, assetName) {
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
      
      console.log('链上数据加载成功，记录数:', chainData.length);
      console.log('assetName:', assetName);
      
      if (!chainData || chainData.length === 0) {
        content.innerHTML = `<p>该资产暂无链上数据</p>`;
        return;
      }

      // 渲染链上数据（每条记录都有导出按钮）
      let dataHTML = `<div class="chain-data-list">`;
      
      chainData.forEach((item, index) => {
        const timestamp = item.Timestamp || item.timestamp || '未知时间';
        const recordId = `record-${businessId}-${index}`;
        // 将数据存储在全局变量中
        window[recordId] = item;
        
        dataHTML += `
          <div class="chain-data-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <h4>记录 #${index + 1} - ${timestamp}</h4>
              <button class="btn-export-small" onclick="exportSingleRecord('${recordId}', '${businessId}', ${index + 1}, '${type}', '${(assetName || '').replace(/'/g, "\\'")}')">
                📥 导出此记录
              </button>
            </div>
            <pre>${JSON.stringify(item, null, 2)}</pre>
          </div>
        `;
      });
      dataHTML += `</div>`;
      
      console.log('生成的HTML长度:', dataHTML.length);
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

// ==================== AI 功能模块 ====================

let currentChainData = []; // 保存当前查看的链上数据
let currentAssetType = '';
let currentBusinessId = '';
let conversationHistory = []; // 保存对话历史

// 修改原有的 loadChainData 函数，添加数据保存和 AI 按钮显示
const originalLoadChainData = window.loadChainData;
window.loadChainData = async function(type, businessId, assetName) {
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
      
      // 保存数据供 AI 使用
      currentChainData = chainData;
      currentAssetType = type;
      currentBusinessId = businessId;
      
      if (!chainData || chainData.length === 0) {
        content.innerHTML = `<p>该资产暂无链上数据</p>`;
        return;
      }

      // 渲染链上数据（添加导出按钮）
      let dataHTML = `<div class="chain-data-list">`;
      
      dataHTML += `<h4>区块链数据记录（共 ${chainData.length} 条）</h4>`;
      
      chainData.forEach((item, index) => {
        const timestamp = item.Timestamp || item.timestamp || item.timestampMs ? new Date(item.timestampMs || item.timestamp).toLocaleString('zh-CN') : '未知时间';
        const recordId = `record-${businessId}-${index}`;
        // 将数据存储在全局变量中
        window[recordId] = item;
        
        dataHTML += `
          <div class="chain-data-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <h5>记录 #${index + 1} - ${timestamp}</h5>
              <button class="btn-export-small" onclick="exportSingleRecord('${recordId}', '${businessId}', ${index + 1}, '${type}', '${(assetName || '').replace(/'/g, "\\'")}')">
                📥 导出此记录
              </button>
            </div>
            <pre>${JSON.stringify(item, null, 2)}</pre>
          </div>
        `;
      });
      dataHTML += `</div>`;
      
      content.innerHTML = dataHTML;
      
      // 显示 AI 功能按钮
      showAIFeatures();
    } else {
      content.innerHTML = `<p style="color: red;">${result.message}</p>`;
    }
  } catch (error) {
    console.error("加载链上数据失败:", error);
    content.innerHTML = `<p style="color: red;">加载失败: ${error.message}</p>`;
  }
};

/**
 * 显示 AI 功能按钮和界面
 */
function showAIFeatures() {
  const section = document.getElementById("chain-data-section");
  
  // 移除已存在的 AI 区域
  const existingAI = document.getElementById('ai-features-container');
  if (existingAI) existingAI.remove();
  
  const aiContainer = document.createElement('div');
  aiContainer.id = 'ai-features-container';
  aiContainer.style.cssText = 'margin-top: 20px; padding: 20px; background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%); border-radius: 12px; border: 2px solid #667eea30;';
  aiContainer.innerHTML = `
    <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
      <button id="ai-analysis-btn" class="ai-btn" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
        🤖 AI 智能分析
      </button>
      <button id="ai-chat-btn" class="ai-btn" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
        💬 向 AI 提问
      </button>
      <span id="ai-loading" style="display: none; color: #667eea; font-size: 14px;">
        <span class="spinner"></span> AI 思考中...
      </span>
    </div>
    
    <!-- AI 分析结果 -->
    <div id="ai-analysis-result" style="display: none; margin-top: 20px; padding: 20px; background: white; border-left: 4px solid #667eea; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
      <h4 style="margin: 0 0 15px 0; color: #667eea; display: flex; align-items: center; gap: 8px;">
        <span>🤖</span> AI 分析报告
      </h4>
      <div id="ai-analysis-content" style="line-height: 1.8; white-space: pre-wrap; color: #333;"></div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; font-size: 12px; color: #999;">
        <span id="ai-tokens-info"></span>
      </div>
    </div>
    
    <!-- AI 聊天界面 -->
    <div id="ai-chat-interface" style="display: none; margin-top: 20px;">
      <div style="background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); overflow: hidden;">
        <div style="padding: 15px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; display: flex; justify-content: space-between; align-items: center;">
          <h4 style="margin: 0; display: flex; align-items: center; gap: 8px;">
            <span>💬</span> AI 助手对话
          </h4>
          <button id="ai-chat-close-top" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 5px 12px; border-radius: 4px; cursor: pointer;">
            ✕ 关闭
          </button>
        </div>
        <div id="ai-chat-messages" style="height: 350px; overflow-y: auto; padding: 20px; background: #f8f9fa;">
          <div style="text-align: center; color: #999; padding: 40px 20px;">
            <div style="font-size: 48px; margin-bottom: 10px;">🤖</div>
            <p>你可以向 AI 提问关于这些数据的任何问题</p>
            <p style="font-size: 12px; margin-top: 10px;">例如："数据趋势如何？"、"有异常吗？"</p>
          </div>
        </div>
        <div style="padding: 15px; background: #fff; border-top: 1px solid #e0e0e0; display: flex; gap: 10px;">
          <input type="text" id="ai-chat-input" placeholder="输入你的问题..." style="flex: 1; padding: 12px; border: 1px solid #e0e0e0; border-radius: 6px; font-size: 14px;" />
          <button id="ai-chat-send" style="padding: 12px 24px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;">
            发送
          </button>
        </div>
      </div>
    </div>
  `;
  
  section.appendChild(aiContainer);
  
  // 绑定事件
  document.getElementById('ai-analysis-btn').onclick = performAIAnalysis;
  document.getElementById('ai-chat-btn').onclick = openAIChat;
  document.getElementById('ai-chat-send').onclick = sendAIQuestion;
  document.getElementById('ai-chat-close-top').onclick = closeAIChat;
  
  // 回车发送
  document.getElementById('ai-chat-input').onkeypress = (e) => {
    if (e.key === 'Enter') sendAIQuestion();
  };
}

/**
 * 执行 AI 分析
 */
async function performAIAnalysis() {
  const resultDiv = document.getElementById('ai-analysis-result');
  const contentDiv = document.getElementById('ai-analysis-content');
  const loadingSpan = document.getElementById('ai-loading');
  const tokensInfo = document.getElementById('ai-tokens-info');
  
  try {
    loadingSpan.style.display = 'inline-block';
    resultDiv.style.display = 'none';
    
    const response = await fetch(`${API_BASE_URL}/ai/analyze-chain-data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        assetType: currentAssetType,
        businessId: currentBusinessId,
        chainData: currentChainData
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      contentDiv.textContent = result.analysis;
      tokensInfo.textContent = `本次分析使用了 ${result.tokensUsed} tokens`;
      resultDiv.style.display = 'block';
    } else {
      alert('AI 分析失败：' + result.message);
    }
    
  } catch (error) {
    console.error('AI 分析错误:', error);
    alert('AI 分析失败，请检查网络连接或稍后重试');
  } finally {
    loadingSpan.style.display = 'none';
  }
}

/**
 * 打开 AI 聊天界面
 */
function openAIChat() {
  const chatInterface = document.getElementById('ai-chat-interface');
  const chatMessages = document.getElementById('ai-chat-messages');
  
  // 清空对话历史
  conversationHistory = [];
  chatMessages.innerHTML = `
    <div style="text-align: center; color: #999; padding: 40px 20px;">
      <div style="font-size: 48px; margin-bottom: 10px;">🤖</div>
      <p>你可以向 AI 提问关于这些数据的任何问题</p>
      <p style="font-size: 12px; margin-top: 10px;">例如："数据趋势如何？"、"有异常吗？"</p>
    </div>
  `;
  
  chatInterface.style.display = 'block';
  document.getElementById('ai-chat-input').focus();
  
  // 滚动到聊天界面
  chatInterface.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * 关闭 AI 聊天界面
 */
function closeAIChat() {
  document.getElementById('ai-chat-interface').style.display = 'none';
}

/**
 * 发送问题给 AI
 */
async function sendAIQuestion() {
  const input = document.getElementById('ai-chat-input');
  const question = input.value.trim();
  
  if (!question) return;
  
  // 显示用户问题
  addChatMessage('user', question);
  input.value = '';
  
  // 显示加载中
  const loadingId = addChatMessage('assistant', '正在思考... 🤔');
  
  try {
    // 构建数据上下文
    const assetNames = {
      'animal': '动物轨迹',
      'lake': '湖泊监测',
      'plant': '植物生长',
      'air': '空气质量'
    };
    
    let context = `资产类型: ${assetNames[currentAssetType] || currentAssetType}\n`;
    context += `业务ID: ${currentBusinessId}\n`;
    context += `数据记录数: ${currentChainData.length}\n`;
    context += `数据概要: ${JSON.stringify(currentChainData.slice(0, 3))}`;
    
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify({
        question,
        context,
        conversationHistory
      })
    });
    
    const result = await response.json();
    
    // 移除加载消息
    document.getElementById(loadingId).remove();
    
    if (result.success) {
      // 显示 AI 回答
      addChatMessage('assistant', result.answer);
      
      // 保存对话历史
      conversationHistory.push(
        { role: 'user', content: question },
        { role: 'assistant', content: result.answer }
      );
    } else {
      addChatMessage('assistant', '❌ 抱歉，我遇到了一些问题：' + result.message);
    }
    
  } catch (error) {
    console.error('AI 对话错误:', error);
    const loadingMsg = document.getElementById(loadingId);
    if (loadingMsg) loadingMsg.remove();
    addChatMessage('assistant', '❌ 抱歉，连接 AI 服务失败，请稍后重试');
  }
}

/**
 * 添加聊天消息
 */
function addChatMessage(role, content) {
  const chatMessages = document.getElementById('ai-chat-messages');
  
  // 如果是第一条消息，清空欢迎文本
  const welcomeDiv = chatMessages.querySelector('div[style*="text-align: center"]');
  if (welcomeDiv) welcomeDiv.remove();
  
  const messageId = 'msg-' + Date.now() + '-' + Math.random();
  
  const messageDiv = document.createElement('div');
  messageDiv.id = messageId;
  messageDiv.style.cssText = `
    margin-bottom: 15px;
    padding: 12px 16px;
    border-radius: 12px;
    max-width: 80%;
    ${role === 'user' 
      ? 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; margin-left: auto; text-align: right;' 
      : 'background: white; color: #333; margin-right: auto; box-shadow: 0 2px 4px rgba(0,0,0,0.1);'}
    animation: fadeIn 0.3s ease-in;
  `;
  messageDiv.innerHTML = `
    <div style="font-size: 11px; opacity: 0.7; margin-bottom: 6px; font-weight: bold;">
      ${role === 'user' ? '👤 我' : '🤖 AI助手'}
    </div>
    <div style="line-height: 1.6; white-space: pre-wrap;">${content}</div>
  `;
  
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  
  return messageId;
}

// 导出单条记录
async function exportSingleRecord(recordId, businessId, recordIndex, assetType, assetName) {
  try {
    // 从全局变量中获取记录数据
    const record = window[recordId];
    if (!record) {
      throw new Error('记录数据未找到');
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("请先登录");
      return;
    }

    // 下载JSON文件
    const jsonResponse = await fetch('/org2/export/single-record', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        assetType: assetType,
        businessId: businessId,
        recordIndex: recordIndex,
        recordData: record
      })
    });

    if (!jsonResponse.ok) {
      const error = await jsonResponse.json();
      throw new Error(error.message || 'Export failed');
    }

    const jsonBlob = await jsonResponse.blob();
    const jsonUrl = window.URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = `${businessId}-record-${recordIndex}.json`;
    document.body.appendChild(jsonLink);
    jsonLink.click();
    document.body.removeChild(jsonLink);
    window.URL.revokeObjectURL(jsonUrl);

    // 等待一下再下载PDF
    await new Promise(resolve => setTimeout(resolve, 500));

    // 下载PDF证书
    const pdfResponse = await fetch('/org2/export/single-record?type=certificate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        assetType: assetType,
        businessId: businessId,
        recordIndex: recordIndex,
        recordData: record
      })
    });

    if (!pdfResponse.ok) {
      throw new Error('Certificate download failed');
    }

    const pdfBlob = await pdfResponse.blob();
    const pdfUrl = window.URL.createObjectURL(pdfBlob);
    const pdfLink = document.createElement('a');
    pdfLink.href = pdfUrl;
    pdfLink.download = `certificate-${businessId}-record-${recordIndex}.pdf`;
    document.body.appendChild(pdfLink);
    pdfLink.click();
    document.body.removeChild(pdfLink);
    window.URL.revokeObjectURL(pdfUrl);

    // 显示成功提示
    const tempDiv = document.createElement('div');
    tempDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #4CAF50; color: white; padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 10000;';
    tempDiv.textContent = `✅ 记录 #${recordIndex} 导出成功！`;
    document.body.appendChild(tempDiv);
    setTimeout(() => {
      tempDiv.remove();
    }, 2000);

  } catch (error) {
    console.error('导出记录失败:', error);
    alert('❌ 导出失败: ' + error.message);
  }
}

// 旧的导出函数（保持兼容）
async function exportChainData(assetType, businessId, assetName) {
  return exportAllChainData(assetType, businessId, assetName);
}

// 旧的下载证书函数（保持兼容）
async function downloadCertificate(assetType, businessId) {
  // 已废弃，现在导出数据时会同时下载证书
  return;
}

/**
 * 加载哈希验证工具界面
 */
function loadHashVerifyTool() {
  const tableContent = document.getElementById("table-content");
  const pagination = document.getElementById("pagination");
  pagination.style.display = "none";

  tableContent.innerHTML = `
    <div class="hash-verify-container">
      <div class="verify-section">
        <h2>🔐 数据完整性验证工具</h2>
        <p class="section-desc">上传导出的JSON文件，系统将计算其SHA-256哈希值，您可以将其与证书上的哈希进行比对以验证数据完整性。</p>
        
        <div class="upload-section">
          <div class="upload-area" id="upload-area">
            <div class="upload-icon">📁</div>
            <p class="upload-text">点击选择文件或拖拽文件到此处</p>
            <p class="upload-hint">支持 .json 格式文件</p>
            <input type="file" id="file-input" accept=".json" style="display: none;">
          </div>
        </div>

        <div id="result-section" style="display: none;">
          <div class="result-card">
            <h3>📊 文件信息</h3>
            <div class="info-row">
              <span class="info-label">文件名:</span>
              <span class="info-value" id="file-name">-</span>
            </div>
            <div class="info-row">
              <span class="info-label">文件大小:</span>
              <span class="info-value" id="file-size">-</span>
            </div>
            <div class="info-row">
              <span class="info-label">计算时间:</span>
              <span class="info-value" id="calc-time">-</span>
            </div>
          </div>

          <div class="hash-result-card">
            <h3>🔑 SHA-256 哈希值</h3>
            <div class="hash-display" id="hash-value">-</div>
            <button class="btn-copy" onclick="copyHash()">📋 复制哈希</button>
          </div>

          <div class="compare-section">
            <h3>🔍 哈希比对</h3>
            <p class="section-desc">将证书上的哈希值粘贴到下方进行比对：</p>
            <textarea id="compare-hash" placeholder="粘贴证书上的哈希值（支持带或不带 0x 前缀）" rows="3"></textarea>
            <button class="btn-compare" onclick="compareHash()">比对哈希</button>
            <div id="compare-result" style="display: none;"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  // 绑定上传事件
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');

  uploadArea.onclick = () => fileInput.click();

  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) handleFileUpload(file);
  };

  // 拖拽上传
  uploadArea.ondragover = (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#4CAF50';
    uploadArea.style.background = '#f0f8f0';
  };

  uploadArea.ondragleave = (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#ddd';
    uploadArea.style.background = '#f9f9f9';
  };

  uploadArea.ondrop = (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#ddd';
    uploadArea.style.background = '#f9f9f9';
    
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };
}

/**
 * 处理文件上传并计算哈希
 */
async function handleFileUpload(file) {
  if (!file.name.endsWith('.json')) {
    alert('⚠️ 请上传 JSON 格式的文件');
    return;
  }

  const startTime = Date.now();
  
  try {
    const fileContent = await file.text();
    
    // 尝试解析JSON并提取data字段用于哈希计算
    let contentToHash = fileContent;
    try {
      const jsonData = JSON.parse(fileContent);
      if (jsonData.exportInfo && jsonData.exportInfo.dataHash) {
        // 只对data字段计算哈希（不包含动态的exportInfo）
        contentToHash = JSON.stringify(jsonData.data, null, 2);
        console.log('原始dataHash:', jsonData.exportInfo.dataHash);
        console.log('用于哈希的数据字符串长度:', contentToHash.length);
        console.log('用于哈希的数据前100字符:', contentToHash.substring(0, 100));
      }
    } catch (e) {
      // 如果不是JSON或解析失败，使用原始内容
      console.log('非JSON文件或解析失败，使用原始内容计算哈希');
    }
    
    // 计算SHA-256哈希
    const encoder = new TextEncoder();
    const data = encoder.encode(contentToHash);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    console.log('前端计算的哈希:', '0x' + hashHex);
    
    const calcTime = Date.now() - startTime;
    
    // 显示结果
    document.getElementById('result-section').style.display = 'block';
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-size').textContent = formatFileSize(file.size);
    document.getElementById('calc-time').textContent = calcTime + ' ms';
    document.getElementById('hash-value').textContent = '0x' + hashHex;
    document.getElementById('compare-result').style.display = 'none';
    document.getElementById('compare-hash').value = '';
    
    // 滚动到结果区域
    document.getElementById('result-section').scrollIntoView({ behavior: 'smooth' });
    
  } catch (error) {
    console.error('文件处理失败:', error);
    alert('❌ 文件处理失败: ' + error.message);
  }
}

/**
 * 复制哈希值
 */
function copyHash() {
  const hashValue = document.getElementById('hash-value').textContent;
  navigator.clipboard.writeText(hashValue).then(() => {
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '✅ 已复制';
    btn.style.background = '#4CAF50';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
    }, 2000);
  }).catch(err => {
    alert('复制失败，请手动复制');
  });
}

/**
 * 比对哈希值
 */
function compareHash() {
  const calculatedHash = document.getElementById('hash-value').textContent.toLowerCase();
  let inputHash = document.getElementById('compare-hash').value.trim().toLowerCase();
  
  if (!inputHash) {
    alert('⚠️ 请输入要比对的哈希值');
    return;
  }
  
  // 移除可能的 0x 前缀
  if (inputHash.startsWith('0x')) {
    inputHash = inputHash.substring(2);
  }
  
  const calculatedHashClean = calculatedHash.startsWith('0x') ? calculatedHash.substring(2) : calculatedHash;
  
  const resultDiv = document.getElementById('compare-result');
  resultDiv.style.display = 'block';
  
  if (calculatedHashClean === inputHash) {
    resultDiv.innerHTML = `
      <div class="compare-success">
        <div class="success-icon">✅</div>
        <h4>验证通过</h4>
        <p>哈希值完全匹配，数据完整性正常，未被篡改。</p>
      </div>
    `;
  } else {
    resultDiv.innerHTML = `
      <div class="compare-fail">
        <div class="fail-icon">❌</div>
        <h4>验证失败</h4>
        <p>哈希值不匹配，数据可能已被修改或损坏。</p>
        <div class="hash-diff">
          <div><strong>计算值:</strong> ${calculatedHash}</div>
          <div><strong>输入值:</strong> 0x${inputHash}</div>
        </div>
      </div>
    `;
  }
  
  resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}
