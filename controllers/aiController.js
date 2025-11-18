// 使用 DeepSeek API (兼容 OpenAI 格式)
const OpenAI = require("openai");

const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

/**
 * AI 分析链上数据
 * POST /ai/analyze-chain-data
 */
const analyzeChainData = async (req, res) => {
  try {
    const { assetType, businessId, chainData } = req.body;
    
    if (!chainData || chainData.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有可分析的数据'
      });
    }
    
    // 构建上下文
    let dataContext = '';
    if (assetType === 'animal') {
      dataContext = `动物ID: ${businessId}\n轨迹数据记录数: ${chainData.length}\n\n详细数据:\n${chainData.slice(0, 10).map((d, i) => 
        `${i+1}. 时间: ${d.timestamp}, 位置: (${d.latitude}, ${d.longitude})`
      ).join('\n')}${chainData.length > 10 ? '\n...(共' + chainData.length + '条记录)' : ''}`;
    } else if (assetType === 'lake') {
      dataContext = `湖泊ID: ${businessId}\n监测数据记录数: ${chainData.length}\n\n详细数据:\n${chainData.slice(0, 10).map((d, i) => 
        `${i+1}. 时间: ${d.timestamp}, 水质: ${d.waterQuality}, 温度: ${d.temperature}°C, 深度: ${d.depth}m, 污染水平: ${d.pollutantLevel}, 水位: ${d.waterLevel}m`
      ).join('\n')}${chainData.length > 10 ? '\n...(共' + chainData.length + '条记录)' : ''}`;
    } else if (assetType === 'plant') {
      dataContext = `植物ID: ${businessId}\n生长数据记录数: ${chainData.length}\n\n详细数据:\n${chainData.slice(0, 10).map((d, i) => 
        `${i+1}. 时间: ${d.timestamp}, 物种: ${d.species}, 生长状态: ${d.growthStatus}, 阶段: ${d.growthStage}`
      ).join('\n')}${chainData.length > 10 ? '\n...(共' + chainData.length + '条记录)' : ''}`;
    } else if (assetType === 'air') {
      dataContext = `监测站ID: ${businessId}\n空气质量数据记录数: ${chainData.length}\n\n详细数据:\n${chainData.slice(0, 10).map((d, i) => 
        `${i+1}. 时间: ${d.timestamp}, PM2.5: ${d.pm25}, PM10: ${d.pm10}, CO2: ${d.co2}, 温度: ${d.temperature}°C, 湿度: ${d.humidity}%`
      ).join('\n')}${chainData.length > 10 ? '\n...(共' + chainData.length + '条记录)' : ''}`;
    }

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat", // DeepSeek Chat 模型
      messages: [
        {
          role: "system",
          content: `你是一个生态环境数据分析专家。请分析以下区块链上的生态监测数据，提供专业的分析报告，包括：
1. 数据概况总结
2. 趋势分析
3. 异常情况识别（如果有）
4. 专业建议

请用简洁、专业的中文回答，使用序号分点说明，每点不超过2句话。`
        },
        {
          role: "user",
          content: `请分析以下${assetType === 'animal' ? '动物轨迹' : assetType === 'lake' ? '湖泊监测' : assetType === 'plant' ? '植物生长' : '空气质量'}数据：\n\n${dataContext}`
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    res.json({
      success: true,
      analysis: completion.choices[0].message.content,
      tokensUsed: completion.usage.total_tokens
    });

  } catch (error) {
    console.error('AI 分析失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'AI 分析失败'
    });
  }
};

/**
 * AI 对话 - 回答用户关于数据的问题
 * POST /ai/chat
 */
const chatWithAI = async (req, res) => {
  try {
    const { question, context, conversationHistory } = req.body;
    
    if (!question) {
      return res.status(400).json({
        success: false,
        message: '问题不能为空'
      });
    }
    
    const messages = [
      {
        role: "system",
        content: `你是一个生态环境数据分析助手。你正在帮助用户理解以下区块链上的生态监测数据：\n${context}\n\n请根据这些数据简洁、准确地回答用户的问题。如果问题超出数据范围，请友好地告知用户。回答控制在3-4句话内。`
      }
    ];

    // 添加对话历史（保留最近5轮）
    if (conversationHistory && conversationHistory.length > 0) {
      messages.push(...conversationHistory.slice(-10));
    }

    // 添加当前问题
    messages.push({
      role: "user",
      content: question
    });

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat", // DeepSeek Chat 模型
      messages: messages,
      temperature: 0.7,
      max_tokens: 500
    });

    res.json({
      success: true,
      answer: completion.choices[0].message.content,
      tokensUsed: completion.usage.total_tokens
    });

  } catch (error) {
    console.error('AI 对话失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'AI 对话失败'
    });
  }
};

module.exports = {
  analyzeChainData,
  chatWithAI
};
