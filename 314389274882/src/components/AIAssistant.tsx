import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

// 定义AI助手的消息类型
interface AIMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

// 定义AI助手的props
interface AIAssistantProps {
  role: 'farmer' | 'buyer' | 'admin'; // 用户角色，用于提供更个性化的回答
}

const AIAssistant: React.FC<AIAssistantProps> = ({ role }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // 系统提示词，根据用户角色调整
  const systemPrompt = `你是一个专业的农业AI助手，需要根据用户角色提供相关帮助。用户角色是${
    role === 'farmer' ? '农户' : role === 'buyer' ? '农产品采购商' : '平台管理员'
  }。你需要能够回答关于农作物种植、市场预测、物流运输、数据分析等方面的问题。`;

  // 模拟AI回答逻辑
  const generateAIResponse = (userMessage: string): string => {
    // 将用户消息转换为小写，便于关键词匹配
    const lowerMessage = userMessage.toLowerCase();
    
    // 农作物种植相关问题
    if (
      lowerMessage.includes('种植') || 
      lowerMessage.includes('栽培') || 
      lowerMessage.includes('生长') ||
      lowerMessage.includes('病虫害') ||
      lowerMessage.includes('施肥') ||
      lowerMessage.includes('灌溉')
    ) {
      const plantingResponses = [
        '根据您的问题，建议您关注作物的生长周期和环境条件。不同作物对光照、温度和湿度的要求有所不同。',
        '对于病虫害防治，建议采用综合防治策略，包括生物防治和物理防治方法，减少化学农药的使用。',
        '科学施肥是提高产量的关键。建议根据土壤测试结果和作物需求进行配方施肥。',
        '合理灌溉能够显著提高作物产量和品质。滴灌和喷灌等节水灌溉技术值得推广应用。',
        '选择适合当地气候和土壤条件的作物品种是成功种植的第一步。建议咨询当地农业技术推广部门获取推荐品种。'
      ];
      return plantingResponses[Math.floor(Math.random() * plantingResponses.length)];
    }
    
    // 市场预测相关问题
    if (
      lowerMessage.includes('价格') || 
      lowerMessage.includes('市场') || 
      lowerMessage.includes('需求') ||
      lowerMessage.includes('供应') ||
      lowerMessage.includes('预测') ||
      lowerMessage.includes('走势')
    ) {
      const marketResponses = [
        '根据历史数据和当前市场趋势分析，未来一个月内，该农产品价格可能会小幅上涨。主要原因是供应端收紧和需求增加。',
        '从市场监测数据来看，近期同类产品的市场需求呈上升趋势，建议关注市场动态，把握销售时机。',
        '考虑到季节性因素和市场库存情况，预计未来两周价格将保持相对稳定。',
        '大数据分析显示，该产品的需求高峰通常出现在每年的第三季度，建议提前做好生产和库存准备。',
        '根据最新的市场调研报告，消费者对有机和绿色农产品的偏好明显增加，这可能会影响未来的市场格局。'
      ];
      return marketResponses[Math.floor(Math.random() * marketResponses.length)];
    }
    
    // 物流运输相关问题
    if (
      lowerMessage.includes('运输') || 
      lowerMessage.includes('物流') || 
      lowerMessage.includes('配送') ||
      lowerMessage.includes('时效') ||
      lowerMessage.includes('路线') ||
      lowerMessage.includes('成本')
    ) {
      const logisticsResponses = [
        '根据您的需求，推荐选择冷链运输方式，以确保农产品的新鲜度。虽然成本略高，但能够有效减少运输损耗。',
        '优化运输路线可以显著降低物流成本和提高配送效率。建议使用智能路线规划系统。',
        '根据北斗卫星定位系统的数据，当前主要运输路线的交通状况良好，预计运输时效不会受到影响。',
        '对于易损农产品，建议采用专业的包装材料和运输设备，减少运输过程中的损耗。',
        '从成本效益分析来看，批量运输能够显著降低单位运输成本，但需要考虑库存成本和资金占用。'
      ];
      return logisticsResponses[Math.floor(Math.random() * logisticsResponses.length)];
    }
    
    // 数据分析相关问题
    if (
      lowerMessage.includes('数据') || 
      lowerMessage.includes('分析') || 
      lowerMessage.includes('统计') ||
      lowerMessage.includes('报表') ||
      lowerMessage.includes('趋势') ||
      lowerMessage.includes('指标')
    ) {
      const dataResponses = [
        '根据平台数据分析，最近一个季度的交易量较去年同期增长了15.3%，主要增长点来自于新用户群体。',
        '通过对历史交易数据的挖掘，发现了一些有趣的消费模式，建议根据这些洞见调整经营策略。',
        '从库存周转率指标来看，当前水平低于行业平均水平，建议优化库存管理策略，减少库存积压。',
        '数据可视化分析显示，不同地区的消费偏好存在显著差异，建议针对性地调整产品组合。',
        '基于机器学习模型的预测结果显示，未来三个月的销售额预计将增长8-12%，但需密切关注市场变化。'
      ];
      return dataResponses[Math.floor(Math.random() * dataResponses.length)];
    }
    
    // 默认回答
    const defaultResponses = [
      '感谢您的提问。我是专业的农业AI助手，能够为您提供农作物种植、市场预测、物流运输、数据分析等方面的帮助。',
      '很高兴为您服务。请问您具体需要哪方面的农业信息或建议？',
      '我随时准备为您提供农业相关的专业解答，请告诉我您的具体问题。',
      '作为您的农业智能助手，我可以帮助您解决种植难题、分析市场趋势、优化物流方案和解读数据报表。',
      '有什么农业方面的问题，都可以随时问我。我会尽力为您提供准确、实用的答案。'
    ];
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  // 发送消息
  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;
    
    // 添加用户消息
    const userMessage: AIMessage = {
      id: `msg-${Date.now()}-user`,
      content: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);
    
    // 滚动到底部
    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
    }, 100);
    
    // 模拟AI思考和回复延迟
    setTimeout(() => {
      const aiResponse: AIMessage = {
        id: `msg-${Date.now()}-ai`,
        content: generateAIResponse(inputMessage),
        sender: 'ai',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
      
      // 滚动到底部
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
      }, 100);
    }, 1500 + Math.random() * 1000);
  };
  
  // 处理键盘事件
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  // 当聊天窗口打开时滚动到底部
  useEffect(() => {
    if (isOpen && chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current!.scrollTop = chatContainerRef.current!.scrollHeight;
      }, 100);
    }
  }, [isOpen]);

  return (
    <>
      {/* 浮动按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed right-6 bottom-6 z-40 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${
          isOpen ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'
        }`}
        aria-label={isOpen ? "关闭AI助手" : "打开AI助手"}
      >
        {isOpen ? (
          <i className="fa-solid fa-times text-xl"></i>
        ) : (
          <i className="fa-solid fa-robot text-xl"></i>
        )}
      </button>
      
      {/* AI助手面板 */}
      {isOpen && (
        <div className="fixed right-6 bottom-24 w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-2xl z-40 overflow-hidden transition-all duration-300 transform scale-100 opacity-100">
          {/* 头部 */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <i className="fa-solid fa-robot text-white"></i>
                </div>
                <div>
                  <h3 className="font-bold text-lg">农业智能助手</h3>
                  <p className="text-sm opacity-90">随时为您提供专业解答</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200"
                aria-label="关闭AI助手"
              >
                <i className="fa-solid fa-times"></i>
              </button>
            </div>
          </div>
          
          {/* 聊天内容 */}
          <div 
            ref={chatContainerRef}
            className="p-4 max-h-[50vh] overflow-y-auto bg-gray-50 dark:bg-gray-900"
          >
            {/* 欢迎消息 */}
            {messages.length === 0 && (
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                  <i className="fa-solid fa-robot text-blue-600 dark:text-blue-400"></i>
                </div>
                <div className="max-w-[80%]">
                  <div className="bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 p-3 rounded-lg rounded-tl-none">
                    <p>您好！我是您的农业智能助手。我可以帮助您解答农作物种植、市场预测、物流运输、数据分析等方面的问题。请问有什么可以帮助您的吗？</p>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {new Date().toLocaleTimeString()}
                  </p>
                </div>
              </div>
            )}
            
            {/* 消息列表 */}
            {messages.map(message => (
              <div 
                key={message.id} 
                className={`flex mb-4 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0 mr-3">
                    <i className="fa-solid fa-robot text-blue-600 dark:text-blue-400"></i>
                  </div>
                )}
                
                <div className={`max-w-[80%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
                  <div 
                    className={cn(
                      'p-3 rounded-lg',
                      message.sender === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 rounded-tl-none'
                    )}
                  >
                    <p>{message.content}</p>
                  </div>
                  <p className={`text-xs mt-1 ${
                    message.sender === 'user' 
                      ? 'text-right text-gray-500 dark:text-gray-400' 
                      : 'text-left text-gray-500 dark:text-gray-400'
                  }`}>
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                
                {message.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 ml-3 order-0">
                    <i className="fa-solid fa-user text-gray-600 dark:text-gray-400"></i>
                  </div>
                )}
              </div>
            ))}
            
            {/* 正在输入提示 */}
            {isTyping && (
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                  <i className="fa-solid fa-robot text-blue-600 dark:text-blue-400"></i>
                </div>
                <div className="max-w-[80%]">
                  <div className="bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 p-3 rounded-lg rounded-tl-none">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* 输入区域 */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入您的问题..."
                className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className={`p-2 rounded-lg transition-all ${
                  inputMessage.trim() && !isTyping
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                }`}
                aria-label="发送消息"
              >
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
              提示：您可以询问关于农作物种植、市场预测、物流运输、数据分析等问题
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;