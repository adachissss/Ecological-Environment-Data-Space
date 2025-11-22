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
    // 简单的匹配逻辑
    if (btn.textContent.toLowerCase().includes(tab.replace('-verify',''))) {
      btn.classList.add("active");
    } else if (tab === 'permissions' && btn.textContent.includes('申请')) {
      btn.classList.add("active");
    } else if (tab === 'hash-verify' && btn.textContent.includes('验证')) {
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
      <div class="error" style="padding:40px; text-align:center;">
        <p>❌ 加载失败: ${error.message}</p>
        <button class="btn-secondary" onclick="loadAssets('${type}')">重试</button>
      </div>
    `;
  }
}

// 渲染表格
function renderTable(assets, type) {
  const tableContent = document.getElementById("table-content");

  if (assets.length === 0) {
    tableContent.innerHTML = `
      <div class="empty-state" style="padding:60px; text-align:center; color:#999;">
        <p>暂无数据 / No Data Available</p>
      </div>
    `;
    return;
  }

  let tableHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Business ID</th>
          <th>Name</th>
          ${type === 'animal' || type === 'plant' ? '<th>Species</th>' : ''}
          <th>Permission</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  assets.forEach(asset => {
    const permissionBadge = getPermissionBadge(asset.permissionStatus);
    tableHTML += `
      <tr>
        <td><strong>${asset.globalId}</strong></td>
        <td>${asset.businessId}</td>
        <td>${asset.name}</td>
        ${type === 'animal' || type === 'plant' ? `<td>${asset.species || '-'}</td>` : ''}
        <td>${permissionBadge}</td>
        <td>
          <button class="btn-view" onclick="viewAssetDetail('${type}', ${asset.globalId})">Detail</button>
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
    return '<span class="badge badge-gray">未申请 None</span>';
  } else if (status === 0) {
    return '<span class="badge badge-warning">审核中 Pending</span>';
  } else if (status === 1) {
    return '<span class="badge badge-success">已通过 Approved</span>';
  } else if (status === 2) {
    return '<span class="badge badge-danger">已驳回 Rejected</span>';
  }
  return '<span class="badge badge-gray">Unknown</span>';
}

// 查看资产详情
async function viewAssetDetail(type, globalId) {
  const modal = document.getElementById("detailModal");
  modal.style.display = "flex";
  modal.classList.add("show"); // 添加 show 类触发动画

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
          <span class="info-label">GLOBAL ID</span>
          <span class="info-value">${asset.globalId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">BUSINESS ID</span>
          <span class="info-value">${asset.businessId}</span>
        </div>
        <div class="info-row">
          <span class="info-label">NAME</span>
          <span class="info-value">${asset.name}</span>
        </div>
      `;
      
      if (asset.species) {
        basicInfoHTML += `
          <div class="info-row">
            <span class="info-label">SPECIES</span>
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
      <p style="font-size:13px; color:#666; margin-bottom:15px;">您还未申请访问该资产的权限 / No access permission</p>
      <button class="btn-primary" onclick="applyPermission(${asset.globalId}, '${type}')">Apply Permission</button>
    `;
  } else if (asset.permissionStatus === 0) {
    // 审核中
    section.innerHTML = `
      <p>⏳ 权限申请审核中 / Audit Pending...</p>
    `;
  } else if (asset.permissionStatus === 1) {
    // 已通过
    section.innerHTML = `
      <p style="margin-bottom:10px; font-size:13px;">✅ 权限审核已通过 / Access Granted</p>
      <button class="btn-primary" onclick="loadChainData('${type}', '${asset.businessId}', '${asset.name || ''}')">View Chain Data</button>
    `;
  } else if (asset.permissionStatus === 2) {
    // 已驳回
    section.innerHTML = `
      <p style="color:#e74c3c">❌ 权限申请已被驳回 / Request Rejected</p>
    `;
  }
}

// 申请权限
async function applyPermission(globalId, type) {
  if (!confirm('Confirm to apply for access?')) {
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

// ==================== AI 功能模块 ====================
// 保持逻辑不变，仅修改生成的HTML样式以适应黑白灰主题

let currentChainData = []; 
let currentAssetType = '';
let currentBusinessId = '';
let conversationHistory = []; 

// 修改原有的 loadChainData 函数
window.loadChainData = async function(type, businessId, assetName) {
  const section = document.getElementById("chain-data-section");
  const content = document.getElementById("chain-data-content");
  
  section.style.display = "block";
  content.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>Loading Blockchain Data...</p>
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
      currentChainData = chainData;
      currentAssetType = type;
      currentBusinessId = businessId;
      
      if (!chainData || chainData.length === 0) {
        content.innerHTML = `<p style="padding:20px; color:#999;">暂无链上数据 / No Data on Chain</p>`;
        return;
      }

      // 渲染链上数据
      let dataHTML = `<div class="chain-data-list">`;
      dataHTML += `<h4 style="margin-bottom:20px; font-family:'Playfair Display', serif;">Blockchain Records (${chainData.length})</h4>`;
      
      chainData.forEach((item, index) => {
        const timestamp = item.Timestamp || item.timestamp || item.timestampMs ? new Date(item.timestampMs || item.timestamp).toLocaleString('zh-CN') : 'Unknown Time';
        const recordId = `record-${businessId}-${index}`;
        window[recordId] = item;
        
        dataHTML += `
          <div class="chain-data-item">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
              <h5 style="margin:0; font-weight:600;">Record #${index + 1} - <span style="font-weight:400; color:#888">${timestamp}</span></h5>
              <button class="btn-export-small" onclick="exportSingleRecord('${recordId}', '${businessId}', ${index + 1}, '${type}', '${(assetName || '').replace(/'/g, "\\'")}')">
                📥 Export
              </button>
            </div>
            <pre>${JSON.stringify(item, null, 2)}</pre>
          </div>
        `;
      });
      dataHTML += `</div>`;
      
      content.innerHTML = dataHTML;
      showAIFeatures(); // 显示 AI 按钮
    } else {
      content.innerHTML = `<p style="color: red;">${result.message}</p>`;
    }
  } catch (error) {
    console.error("加载链上数据失败:", error);
    content.innerHTML = `<p style="color: red;">加载失败: ${error.message}</p>`;
  }
};

// 显示 AI 功能按钮（样式已修改为适应新主题）
function showAIFeatures() {
  const section = document.getElementById("chain-data-section");
  const existingAI = document.getElementById('ai-features-container');
  if (existingAI) existingAI.remove();
  
  const aiContainer = document.createElement('div');
  aiContainer.id = 'ai-features-container';
  // 内联样式被移除，转而在 CSS 中定义 #ai-features-container
  aiContainer.innerHTML = `
    <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
      <button id="ai-analysis-btn" class="ai-btn">
        🤖 AI Intelligent Analysis
      </button>
      <button id="ai-chat-btn" class="ai-btn">
        💬 Ask AI Assistant
      </button>
      <span id="ai-loading" style="display: none; color: #666; font-size: 13px; margin-left:10px;">
        <span class="spinner" style="width:16px; height:16px; display:inline-block; margin:0; vertical-align:middle; border-top-color:#666;"></span> Analyzing...
      </span>
    </div>
    
    <div id="ai-analysis-result" style="display: none; margin-top: 20px; padding: 20px; background: white; border-left: 3px solid #000; border-radius: 8px; box-shadow: 0 5px 15px rgba(0,0,0,0.05);">
      <h4 style="margin: 0 0 15px 0; font-family: 'Playfair Display', serif; font-size:18px;">
        AI Analysis Report
      </h4>
      <div id="ai-analysis-content" style="line-height: 1.8; white-space: pre-wrap; color: #333; font-size:14px;"></div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; font-size: 12px; color: #999;">
        <span id="ai-tokens-info"></span>
      </div>
    </div>
    
    <div id="ai-chat-interface" style="display: none; margin-top: 20px;">
      <div style="background: white; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); overflow: hidden; border:1px solid #eee;">
        <div style="padding: 15px 20px; background: #1a1a1a; color: white; display: flex; justify-content: space-between; align-items: center;">
          <h4 style="margin: 0; display: flex; align-items: center; gap: 8px; font-size:14px;">
            <span>💬</span> AI Assistant
          </h4>
          <button id="ai-chat-close-top" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 5px 12px; border-radius: 4px; cursor: pointer; font-size:12px;">
            ✕
          </button>
        </div>
        <div id="ai-chat-messages" style="height: 350px; overflow-y: auto; padding: 20px; background: #f9f9f9;">
          <div style="text-align: center; color: #999; padding: 40px 20px;">
            <div style="font-size: 32px; margin-bottom: 10px; opacity:0.5;">🤖</div>
            <p style="font-size:13px;">Feel free to ask questions about the data.</p>
          </div>
        </div>
        <div style="padding: 15px; background: #fff; border-top: 1px solid #eee; display: flex; gap: 10px;">
          <input type="text" id="ai-chat-input" placeholder="Type your question..." style="flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px;" />
          <button id="ai-chat-send" style="padding: 0 24px; background: #1a1a1a; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500; font-size:13px;">
            Send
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
  document.getElementById('ai-chat-input').onkeypress = (e) => {
    if (e.key === 'Enter') sendAIQuestion();
  };
}

// 执行 AI 分析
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
      tokensInfo.textContent = `Token Usage: ${result.tokensUsed}`;
      resultDiv.style.display = 'block';
    } else {
      alert('AI Analysis Failed: ' + result.message);
    }
    
  } catch (error) {
    console.error('AI Error:', error);
    alert('Network error, please try again later.');
  } finally {
    loadingSpan.style.display = 'none';
  }
}

// 打开 AI 聊天
function openAIChat() {
  const chatInterface = document.getElementById('ai-chat-interface');
  const chatMessages = document.getElementById('ai-chat-messages');
  
  conversationHistory = [];
  chatMessages.innerHTML = `
    <div style="text-align: center; color: #999; padding: 40px 20px;">
      <div style="font-size: 32px; margin-bottom: 10px; opacity:0.5;">🤖</div>
      <p style="font-size:13px;">Feel free to ask questions about the data.</p>
    </div>
  `;
  
  chatInterface.style.display = 'block';
  document.getElementById('ai-chat-input').focus();
  chatInterface.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closeAIChat() {
  document.getElementById('ai-chat-interface').style.display = 'none';
}

// 发送 AI 问题
async function sendAIQuestion() {
  const input = document.getElementById('ai-chat-input');
  const question = input.value.trim();
  
  if (!question) return;
  
  addChatMessage('user', question);
  input.value = '';
  
  const loadingId = addChatMessage('assistant', 'Thinking...');
  
  try {
    const assetNames = { 'animal': 'Animal', 'lake': 'Lake', 'plant': 'Plant', 'air': 'Air' };
    
    let context = `Asset Type: ${assetNames[currentAssetType] || currentAssetType}\n`;
    context += `ID: ${currentBusinessId}\n`;
    context += `Record Count: ${currentChainData.length}\n`;
    context += `Data Summary: ${JSON.stringify(currentChainData.slice(0, 3))}`;
    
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
    document.getElementById(loadingId).remove();
    
    if (result.success) {
      addChatMessage('assistant', result.answer);
      conversationHistory.push(
        { role: 'user', content: question },
        { role: 'assistant', content: result.answer }
      );
    } else {
      addChatMessage('assistant', '❌ Error: ' + result.message);
    }
  } catch (error) {
    document.getElementById(loadingId).remove();
    addChatMessage('assistant', '❌ Connection failed');
  }
}

// 添加聊天消息（适配黑白配色）
function addChatMessage(role, content) {
  const chatMessages = document.getElementById('ai-chat-messages');
  const welcomeDiv = chatMessages.querySelector('div[style*="text-align: center"]');
  if (welcomeDiv) welcomeDiv.remove();
  
  const messageId = 'msg-' + Date.now();
  const messageDiv = document.createElement('div');
  messageDiv.id = messageId;
  
  // 只有这里为了简便使用了内联样式，但配色已改为黑白
  const userStyle = 'background: #1a1a1a; color: white; margin-left: auto; border-radius: 12px 12px 0 12px;';
  const aiStyle = 'background: white; color: #333; margin-right: auto; border: 1px solid #eee; border-radius: 12px 12px 12px 0;';
  
  messageDiv.style.cssText = `
    margin-bottom: 15px; padding: 12px 16px; max-width: 80%; font-size:13px;
    ${role === 'user' ? userStyle : aiStyle}
    animation: fadeIn 0.3s ease-in;
  `;
  
  messageDiv.innerHTML = `
    <div style="font-size: 10px; opacity: 0.6; margin-bottom: 4px; font-weight: 600;">
      ${role === 'user' ? 'ME' : 'AI'}
    </div>
    <div style="line-height: 1.6; white-space: pre-wrap;">${content}</div>
  `;
  
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return messageId;
}

// 导出单条记录 (保持原有逻辑)
async function exportSingleRecord(recordId, businessId, recordIndex, assetType, assetName) {
  try {
    const record = window[recordId];
    if (!record) throw new Error('Data not found');
    const token = localStorage.getItem("token");
    if (!token) { alert("Please log in"); return; }

    // 下载JSON
    const jsonResponse = await fetch('/org2/export/single-record', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ assetType, businessId, recordIndex, recordData: record })
    });

    if (!jsonResponse.ok) throw new Error('Export failed');
    const jsonBlob = await jsonResponse.blob();
    const jsonUrl = window.URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement('a');
    jsonLink.href = jsonUrl;
    jsonLink.download = `${businessId}-record-${recordIndex}.json`;
    document.body.appendChild(jsonLink);
    jsonLink.click();
    document.body.removeChild(jsonLink);
    window.URL.revokeObjectURL(jsonUrl);

    await new Promise(r => setTimeout(r, 500));

    // 下载PDF
    const pdfResponse = await fetch('/org2/export/single-record?type=certificate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ assetType, businessId, recordIndex, recordData: record })
    });
    
    if (!pdfResponse.ok) throw new Error('Certificate failed');
    const pdfBlob = await pdfResponse.blob();
    const pdfUrl = window.URL.createObjectURL(pdfBlob);
    const pdfLink = document.createElement('a');
    pdfLink.href = pdfUrl;
    pdfLink.download = `certificate-${businessId}-record-${recordIndex}.pdf`;
    document.body.appendChild(pdfLink);
    pdfLink.click();
    document.body.removeChild(pdfLink);
    window.URL.revokeObjectURL(pdfUrl);

    alert(`✅ Record #${recordIndex} Exported Successfully!`);
  } catch (error) {
    console.error('Export failed:', error);
    alert('❌ Export Failed: ' + error.message);
  }
}

// 加载我的权限申请列表
async function loadMyPermissions() {
  const tableContent = document.getElementById("table-content");
  tableContent.innerHTML = `<div class="loading"><div class="spinner"></div><p>Loading Permissions...</p></div>`;

  try {
    const response = await fetch(`${API_BASE_URL}/org2/permissions`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const result = await response.json();
    if (result.success && result.data) {
      renderPermissionsTable(result.data);
    } else {
      throw new Error(result.message || 'Failed');
    }
  } catch (error) {
    tableContent.innerHTML = `<div class="error"><p>❌ Failed: ${error.message}</p></div>`;
  }
}

// 渲染权限申请表格
function renderPermissionsTable(permissions) {
  const tableContent = document.getElementById("table-content");
  if (permissions.length === 0) {
    tableContent.innerHTML = `<div class="empty-state" style="padding:40px; text-align:center; color:#999"><p>No Applications Found</p></div>`;
    return;
  }

  let tableHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>App ID</th>
          <th>Type</th>
          <th>Business ID</th>
          <th>Name</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  permissions.forEach(perm => {
    const permissionBadge = getPermissionBadge(perm.permissionStatus);
    tableHTML += `
      <tr>
        <td>${perm.id}</td>
        <td style="text-transform:capitalize">${perm.assetType}</td>
        <td>${perm.businessId}</td>
        <td>${perm.name}</td>
        <td>${permissionBadge}</td>
        <td>
          <button class="btn-view" onclick="viewAssetDetail('${perm.assetType}', ${perm.globalId})">Detail</button>
        </td>
      </tr>
    `;
  });

  tableHTML += `</tbody></table>`;
  tableContent.innerHTML = tableHTML;
  document.getElementById("pagination").style.display = "none";
}

function closeDetailModal() {
  const modal = document.getElementById("detailModal");
  modal.classList.remove("show"); // 移除 show 类触发淡出动画
  setTimeout(() => {
    modal.style.display = "none";
  }, 300);
}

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
  pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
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

// 哈希验证工具 (保持逻辑，美化HTML输出)
function loadHashVerifyTool() {
  const tableContent = document.getElementById("table-content");
  document.getElementById("pagination").style.display = "none";

  tableContent.innerHTML = `
    <div class="hash-verify-container">
      <div class="verify-section">
        <h2 class="section-title" style="font-size:24px; margin-bottom:10px;">🔐 Data Integrity Verification</h2>
        <p class="section-desc" style="color:#666; margin-bottom:30px;">Upload the JSON file to verify its SHA-256 hash against the certificate.</p>
        
        <div class="upload-section">
          <div class="upload-area" id="upload-area">
            <div class="upload-icon">📁</div>
            <p class="upload-text">Click or Drag JSON file here</p>
            <input type="file" id="file-input" accept=".json" style="display: none;">
          </div>
        </div>

        <div id="result-section" style="display: none;">
          <div class="result-card">
            <h3 style="font-family:'Playfair Display'; margin-bottom:15px;">File Information</h3>
            <div class="info-row"><span class="info-label">Name:</span><span class="info-value" id="file-name">-</span></div>
            <div class="info-row"><span class="info-label">Size:</span><span class="info-value" id="file-size">-</span></div>
            <div class="info-row"><span class="info-label">Time:</span><span class="info-value" id="calc-time">-</span></div>
          </div>

          <div class="hash-result-card">
            <h3 style="font-family:'Playfair Display'; margin-bottom:15px;">SHA-256 Hash</h3>
            <div class="hash-display" id="hash-value">-</div>
            <button class="btn-copy" onclick="copyHash()">📋 Copy Hash</button>
          </div>

          <div class="compare-section" style="margin-top:30px; text-align:left;">
            <h3 style="font-family:'Playfair Display'; margin-bottom:10px;">Compare Hash</h3>
            <p style="font-size:13px; color:#666; margin-bottom:10px;">Paste certificate hash below:</p>
            <textarea id="compare-hash" placeholder="Paste hash here (with or without 0x)..." rows="2"></textarea>
            <button class="btn-compare" onclick="compareHash()" style="width:100%; margin-top:10px;">Verify Match</button>
            <div id="compare-result" style="display: none; margin-top:20px;"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');

  uploadArea.onclick = () => fileInput.click();
  fileInput.onchange = (e) => { const file = e.target.files[0]; if (file) handleFileUpload(file); };

  uploadArea.ondragover = (e) => { e.preventDefault(); uploadArea.style.borderColor = '#000'; };
  uploadArea.ondragleave = (e) => { e.preventDefault(); uploadArea.style.borderColor = '#eee'; };
  uploadArea.ondrop = (e) => { e.preventDefault(); uploadArea.style.borderColor = '#eee'; const file = e.dataTransfer.files[0]; if (file) handleFileUpload(file); };
}

// 保持原有的 handleFileUpload, copyHash, compareHash, formatFileSize 函数逻辑
// 仅微调 compareHash 的输出样式
async function handleFileUpload(file) {
  if (!file.name.endsWith('.json')) { alert('⚠️ Please upload JSON file'); return; }
  const startTime = Date.now();
  try {
    const fileContent = await file.text();
    let contentToHash = fileContent;
    try {
      const jsonData = JSON.parse(fileContent);
      if (jsonData.exportInfo && jsonData.exportInfo.dataHash) {
        contentToHash = JSON.stringify(jsonData.data, null, 2);
      }
    } catch (e) {}
    
    const encoder = new TextEncoder();
    const data = encoder.encode(contentToHash);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    const calcTime = Date.now() - startTime;
    document.getElementById('result-section').style.display = 'block';
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-size').textContent = formatFileSize(file.size);
    document.getElementById('calc-time').textContent = calcTime + ' ms';
    document.getElementById('hash-value').textContent = '0x' + hashHex;
    document.getElementById('compare-result').style.display = 'none';
    document.getElementById('compare-hash').value = '';
    document.getElementById('result-section').scrollIntoView({ behavior: 'smooth' });
  } catch (error) { alert('❌ Error: ' + error.message); }
}

function copyHash() {
  const hashValue = document.getElementById('hash-value').textContent;
  navigator.clipboard.writeText(hashValue).then(() => { alert('Copied!'); });
}

function compareHash() {
  const calculatedHash = document.getElementById('hash-value').textContent.toLowerCase();
  let inputHash = document.getElementById('compare-hash').value.trim().toLowerCase();
  if (!inputHash) { alert('Please input hash'); return; }
  if (inputHash.startsWith('0x')) inputHash = inputHash.substring(2);
  const calculatedHashClean = calculatedHash.startsWith('0x') ? calculatedHash.substring(2) : calculatedHash;
  
  const resultDiv = document.getElementById('compare-result');
  resultDiv.style.display = 'block';
  
  if (calculatedHashClean === inputHash) {
    resultDiv.innerHTML = `
      <div style="background:#f0fdf4; border:1px solid #15803d; padding:15px; border-radius:8px; color:#15803d;">
        <h4 style="margin:0">✅ Verification Passed</h4>
        <p style="margin:5px 0 0 0; font-size:13px;">Hashes match perfectly. Data is intact.</p>
      </div>
    `;
  } else {
    resultDiv.innerHTML = `
      <div style="background:#fef2f2; border:1px solid #b91c1c; padding:15px; border-radius:8px; color:#b91c1c;">
        <h4 style="margin:0">❌ Verification Failed</h4>
        <p style="margin:5px 0 0 0; font-size:13px;">Hash mismatch. Data might be modified.</p>
      </div>
    `;
  }
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}