import React, { useState, useEffect, useContext } from 'react';
// 导入 mock 数据和工具函数
import { 
  mockUsers,
  getConversationsFromLocalStorage,
  getMessagesFromLocalStorage,
  saveConversationsToLocalStorage,
  saveMessagesToLocalStorage,
  generateTransactionStats,
  generateAuctionItems,
  generateGroupBuyItems,
  getCancelRequestsFromLocalStorage,
  saveCancelRequestsToLocalStorage
} from '@/mocks/agricultureData';
// 导入类型定义
import { 
  User, 
  UserRole, 
  Conversation, 
  Message,
  AuctionItem,
  GroupBuyItem,
  AuctionStatus,
  AuctionCancelRequest
} from '@/types/agriculture';
import { useTheme } from '@/hooks/useTheme';
import { AuthContext } from '@/contexts/authContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
  import { cn } from '@/lib/utils';
  import AIAssistant from '@/components/AIAssistant';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';



const AdminDashboard: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [showUserDetail, setShowUserDetail] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [transactionStats, setTransactionStats] = useState<any>(null);
  const [auctionItems, setAuctionItems] = useState<AuctionItem[]>([]);
  const [groupBuyItems, setGroupBuyItems] = useState<GroupBuyItem[]>([]);
  const [cancelRequests, setCancelRequests] = useState<AuctionCancelRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'conversations' | 'users' | 'transactions' | 'cancelRequests'>('dashboard');
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // 检查用户是否已登录且是管理员
  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [isAuthenticated, user, navigate]);
  
  // 初始化数据
  useEffect(() => {
    // 初始化会话和消息数据
    const savedConversations = getConversationsFromLocalStorage();
    const savedMessages = getMessagesFromLocalStorage();
    setConversations(savedConversations);
    setMessages(savedMessages);
    
    // 初始化用户数据
    setUsers(mockUsers.filter(u => u.role !== UserRole.ADMIN));
    
    // 初始化交易统计数据
    const stats = generateTransactionStats();
    setTransactionStats(stats);
    
    // 初始化竞拍和团购数据
    setAuctionItems(generateAuctionItems());
    setGroupBuyItems(generateGroupBuyItems());
    
    // 初始化取消申请数据
    const requests = getCancelRequestsFromLocalStorage();
    setCancelRequests(requests);
  }, []);
  
  // 获取会话对方用户信息
  const getConversationParticipant = (conversation: Conversation) => {
    const participantId = conversation.participants.find(id => id !== user?.id);
   return mockUsers.find(u => u.id === participantId);
};

// 删除用户
const handleDeleteUser = (userId: string) => {
  // 从mockUsers中删除用户
  const updatedUsers = mockUsers.filter(u => u.id !== userId);
  
  // 更新状态
  setUsers(updatedUsers.filter(u => u.role !== UserRole.ADMIN));
  
  // 显示成功提示
  toast.success('用户已成功删除');
};

// 中止交易
const handleCancelTransaction = (transactionId: string, type: 'auction' | 'groupBuy', isRefund: boolean = false) => {
  const operationType = isRefund ? '退款' : '取消';
  
  // 显示确认对话框
  if (!window.confirm(`确定要${operationType}该${type === 'auction' ? '竞拍' : '团购'}交易吗？此操作${isRefund ? '将向出价方退款' : '将停止当前交易'}。`)) {
    return;
  }
  
  if (type === 'auction') {
    // 更新竞拍状态为已取消/已退款
    const updatedAuctions = auctionItems.map(item => {
      if (item.id === transactionId) {
        return { 
          ...item, 
          status: isRefund ? 'refunded' as AuctionStatus : 'cancelled' as AuctionStatus,
          refunded: isRefund  // 标记为已退款
        };
      }
      return item;
    });
    setAuctionItems(updatedAuctions);
  } else {
    // 更新团购状态为已取消/已退款
    const updatedGroupBuys = groupBuyItems.map(item => {
      if (item.id === transactionId) {
        return { 
          ...item, 
          status: isRefund ? 'refunded' : 'cancelled',
          refunded: isRefund  // 标记为已退款
        };
      }
      return item;
    });
    setGroupBuyItems(updatedGroupBuys);
  }
  
  toast.success(`${type === 'auction' ? '竞拍' : '团购'}交易已成功${operationType}！${isRefund ? '资金已退还给出价方。' : ''}`);
};
  
  // 处理选择会话
  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversation(conversationId);
    setShowChat(true);
  };
  
  // 发送消息
  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation || !user) return;
    
    // 查找当前会话
    const conversation = conversations.find(c => c.id === selectedConversation);
    if (!conversation) return;
    
    // 确定接收者ID（非当前用户的参与者）
    const receiverId = conversation.participants.find(id => id !== user.id) || '';
    
    // 创建新消息
    const message: Message = {
      id: `msg-${Date.now()}`,
      conversationId: selectedConversation,
      senderId: user.id,
      receiverId,
      content: newMessage.trim(),
      timestamp: new Date(),
      isRead: false
    };
    
    // 更新消息列表
    const updatedMessages = {
      ...messages,
      [selectedConversation]: [...(messages[selectedConversation] || []), message]
    };
    
    // 更新会话列表中的最后消息
    const updatedConversations = conversations.map(c => {
      if (c.id === selectedConversation) {
        return {
          ...c,
          lastMessage: message,
          unreadCount: 0,
          updatedAt: new Date()
        };
      }
      return c;
    });
    
    // 保存到状态和localStorage
    setMessages(updatedMessages);
    setConversations(updatedConversations);
    saveMessagesToLocalStorage(updatedMessages);
    saveConversationsToLocalStorage(updatedConversations);
    
    // 清空输入框
    setNewMessage('');
  };
  
  // 查看用户详情
  const handleViewUserDetail = (user: User) => {
    setSelectedUser(user);
    setShowUserDetail(true);
  };
  
  // 与用户创建对话
  const handleStartConversation = (targetUser: User) => {
    // 检查是否已有对话
    const existingConversation = conversations.find(c => 
      c.participants.includes(user?.id || '') && c.participants.includes(targetUser.id)
    );
    
    if (existingConversation) {
      // 如果已有对话，直接打开
      setSelectedConversation(existingConversation.id);
    } else {
      // 创建新对话
      const newConversation: Conversation = {
        id: `conv-${Date.now()}`,
        participants: [user?.id || '', targetUser.id],
        lastMessage: null,
        unreadCount: 0,
        updatedAt: new Date()
      };
      
      // 更新会话列表
      const updatedConversations = [newConversation, ...conversations];
      setConversations(updatedConversations);
      saveConversationsToLocalStorage(updatedConversations);
      
      // 初始化消息列表
      const updatedMessages = {
        ...messages,
        [newConversation.id]: []
      };
      setMessages(updatedMessages);
      saveMessagesToLocalStorage(updatedMessages);
      
      // 打开新对话
      setSelectedConversation(newConversation.id);
    }
    
    setShowChat(true);
  };
  
  // 获取用户角色样式
  const getUserRoleStyle = (role: UserRole) => {
    switch (role) {
      case UserRole.FARMER:
        return { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200', label: '农户' };
      case UserRole.BUYER:
        return { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-200', label: '客户' };
      default:
        return { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', label: '未知' };
    }
  };
  
  // 饼图数据
  const pieData = [
    { name: '竞拍交易', value: transactionStats?.amountByType?.auction || 0 },
    { name: '团购交易', value: transactionStats?.amountByType?.groupBuy || 0 }
  ];
  
  const COLORS = ['#4f46e5', '#10b981'];

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 ${theme}`}>
      {/* 顶部导航栏 */}
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
             <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center">
                      <i className="fa-solid fa-shield-halved"></i>
                  </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">天津农产品信息平台 - 管理端</h1>
            </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <i className="fa-solid fa-moon"></i>
              ) : (
                <i className="fa-solid fa-sun"></i>
              )}
            </button>
            
            <div className="relative group">
              <button className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <i className="fa-solid fa-user text-gray-600 dark:text-gray-300"></i>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user?.name}</span>
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <i className="fa-solid fa-sign-out-alt mr-2"></i>退出登录
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* 主内容区 */}
      <main className="container mx-auto px-4 py-8">
        {/* 导航标签 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-8 overflow-x-auto">
          <div className="flex space-x-2 md:space-x-4">
            <button
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center whitespace-nowrap',
                activeTab === 'dashboard'
                  ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              onClick={() => setActiveTab('dashboard')}
            >
              <i className="fa-solid fa-chart-pie mr-2"></i>
              <span>数据概览</span>
            </button>
            <button
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center whitespace-nowrap',
                activeTab === 'users'
                  ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              onClick={() => setActiveTab('users')}
            >
              <i className="fa-solid fa-users mr-2"></i>
              <span>用户管理</span>
            </button>
            <button
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center whitespace-nowrap',
                activeTab === 'conversations'
                  ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              onClick={() => setActiveTab('conversations')}
            >
              <i className="fa-solid fa-comments mr-2"></i>
              <span>消息管理</span>
            </button>
            <button
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center whitespace-nowrap',
                activeTab === 'transactions'
                  ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              onClick={() => setActiveTab('transactions')}
            >
              <i className="fa-solid fa-receipt mr-2"></i>
              <span>交易管理</span>
            </button>
            <button
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center whitespace-nowrap',
                activeTab === 'cancelRequests'
                  ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              )}
              onClick={() => setActiveTab('cancelRequests')}
            >
              <i className="fa-solid fa-calendar-xmark mr-2"></i>
              <span>取消申请</span>
              {cancelRequests.filter(r => r.status === 'pending').length > 0 && (
                <span className="ml-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                  {cancelRequests.filter(r => r.status === 'pending').length}
                </span>
              )}
            </button>
          </div>
        </div>
        
        {/* 数据概览 */}
        {activeTab === 'dashboard' && (
          <section className="space-y-8">
            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">总用户数</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{users.length}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                    <i className="fa-solid fa-users text-blue-600 dark:text-blue-400 text-xl"></i>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <i className="fa-solid fa-arrow-up text-green-500 mr-1"></i>
                  <span className="text-green-500">12%</span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">较上月</span>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">总交易金额</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">¥{transactionStats?.totalAmount?.toLocaleString() || '0'}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                    <i className="fa-solid fa-yuan-sign text-green-600 dark:text-green-400 text-xl"></i>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <i className="fa-solid fa-arrow-up text-green-500 mr-1"></i>
                  <span className="text-green-500">8.5%</span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">较上月</span>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">总交易笔数</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{transactionStats?.totalTransactions || '0'}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                    <i className="fa-solid fa-file-invoice text-purple-600 dark:text-purple-400 text-xl"></i>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <i className="fa-solid fa-arrow-up text-green-500 mr-1"></i>
                  <span className="text-green-500">5.2%</span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">较上月</span>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">活跃会话</p>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{conversations.length}</h3>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center">
                    <i className="fa-solid fa-comments text-orange-600 dark:text-orange-400 text-xl"></i>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <i className="fa-solid fa-arrow-up text-green-500 mr-1"></i>
                  <span className="text-green-500">23%</span>
                  <span className="text-gray-500 dark:text-gray-400 ml-1">较上月</span>
                </div>
              </div>
            </div>
            
            {/* 图表区域 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 月度交易额趋势 */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">月度交易额趋势</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={transactionStats?.monthlyData || []}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                        domain={[0, 'auto']}
                        tickFormatter={(value) => `¥${value}`}
                      />
                      <Tooltip
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                          borderRadius: '0.5rem', 
                          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                          border: 'none',
                          padding: '0.5rem'
                        }}
                        formatter={(value) => [`¥${value}`, '交易额']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="amount" 
                        stroke="#8b5cf6" 
                        strokeWidth={3}
                        dot={{ stroke: '#8b5cf6', strokeWidth: 2, r: 4, fill: 'white' }}
                        activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2, fill: '#8b5cf6' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              
              {/* 交易类型分布 */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">交易类型分布</h3>
                <div className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [`¥${value}`, '金额']}
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                          borderRadius: '0.5rem', 
                          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                          border: 'none',
                          padding: '0.5rem'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            
            {/* 最新交易 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">最新交易</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-750">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        交易类型
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        产品名称
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        交易金额
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        交易时间
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        状态
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {auctionItems.slice(0, 5).map((item, index) => (
                      <tr key={item.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            竞拍
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {item.productName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          ¥{item.currentPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.endTime.toLocaleString('zh-CN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                           <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              item.status === 'active' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                : item.status === 'completed' 
                                  ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' 
                                  : item.status === 'upcoming'
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {item.status === 'active' ? '进行中' : item.status === 'completed' ? '已完成' : item.status === 'upcoming' ? '即将开始' : '已中止'}
                            </span>
                        </td>
                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                           {item.status === 'active' && (
                             <button
                               onClick={() => handleCancelTransaction(item.id, 'auction')}
                               className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                             >
                               中止交易
                             </button>
                           )}
                           {item.status === 'completed' && !item.refunded && (
                             <button
                               onClick={() => handleCancelTransaction(item.id, 'auction', true)}
                               className="text-orange-600 dark:text-orange-400 hover:text-orange-900 dark:hover:text-orange-300"
                             >
                               退款
                             </button>
                           )}
                           {item.refunded && (
                             <span className="text-green-600 dark:text-green-400">
                               已退款
                             </span>
                           )}
                         </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
        
        {/* 用户管理 */}
        {activeTab === 'users' && (
          <section className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">用户列表</h3>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="搜索用户..."
                    className="w-64 pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-750">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        用户ID
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        用户名
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        姓名
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        角色
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        位置
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        联系方式
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {users.map((user, index) => {
                      const roleStyle = getUserRoleStyle(user.role);
                      return (
                        <tr key={user.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {user.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <img 
                                  className="h-10 w-10 rounded-full object-cover"
                                  src={user.avatar || "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E9%BB%98%E8%AE%A4%E7%94%A8%E6%88%B7%E5%A4%B4%E5%83%8F&sign=f2f599997a053c281bdf248c8bd420dd"}
                                  alt={user.name}
                                />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {user.username}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                            {user.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`${roleStyle.bg} ${roleStyle.text} inline-flex text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                              {roleStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {user.location || '未知'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {user.contactInfo || '未提供'}
                          </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleViewUserDetail(user)}
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 mr-3"
                        >
                          查看详情
                        </button>
                        <button
                          onClick={() => handleStartConversation(user)}
                          className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 mr-3"
                        >
                          发送消息
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`确定要删除用户 ${user.name} 吗？此操作不可撤销。`)) {
                              handleDeleteUser(user.id);
                            }
                          }}
                          className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                        >
                          删除账号
                        </button>
                      </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
        
        {/* 消息管理 */}
        {activeTab === 'conversations' && (
          <section className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">所有对话记录</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {conversations.map(conversation => {
                  const participant = getConversationParticipant(conversation);
                  
                  return (
                    <div
                      key={conversation.id}
                      className="bg-gray-50 dark:bg-gray-750 rounded-lg p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      onClick={() => handleSelectConversation(conversation.id)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            {participant?.avatar ? (
                              <img src={participant.avatar} alt={participant.name} className="w-full h-full object-cover rounded-full" />
                            ) : (
                              <i className="fa-solid fa-user text-gray-400"></i>
                            )}
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">{participant?.name || '未知用户'}</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {participant?.role === UserRole.FARMER ? '农户' : '客户'}
                            </p>
                          </div>
                        </div>
                        {conversation.unreadCount > 0 && (
                          <span className="inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                      
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
                          {conversation.lastMessage?.content || '暂无消息'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-right">
                          {conversation.lastMessage && new Date(conversation.lastMessage.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        
        {/* 交易管理 */}
        {activeTab === 'transactions' && (
          <section className="space-y-6">
            {/* 竞拍交易 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">竞拍交易</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-750">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        产品名称
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        卖家
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        起拍价
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        当前价格
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        数量
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        状态
                      </th>
                       <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        结束时间
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                     {auctionItems.map((item, index) => (
                      <tr key={item.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {item.productName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.sellerName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          ¥{item.startingPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          ¥{item.currentPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            item.status === 'active' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                              : item.status === 'completed' 
                                ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' 
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          }`}>
                            {item.status === 'active' ? '进行中' : item.status === 'completed' ? '已完成' : '即将开始'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.endTime.toLocaleString('zh-CN')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {item.status === 'active' && (
                            <button
                              onClick={() => handleCancelTransaction(item.id, 'auction')}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                            >
                              中止交易
                            </button>
                          )}
                          {item.status === 'completed' && !item.refunded && (
                            <button
                              onClick={() => handleCancelTransaction(item.id, 'auction', true)}
                              className="text-orange-600 dark:text-orange-400 hover:text-orange-900 dark:hover:text-orange-300"
                            >
                              退款
                            </button>
                          )}
                          {item.refunded && (
                            <span className="text-green-600 dark:text-green-400">
                              已退款
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            {/* 团购交易 */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">团购交易</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-750">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        产品名称
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        卖家
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        原价
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        团购价
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        参团人数
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        状态
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        结束时间
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {groupBuyItems.map((item, index) => (
                      <tr key={item.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {item.productName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.sellerName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 line-through">
                          ¥{item.originalPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 dark:text-red-400">
                          ¥{item.groupPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.currentParticipants}/{item.minParticipants}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                           <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              item.status === 'active' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                                : item.status === 'completed' 
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' 
                                  : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                              {item.status === 'active' ? '进行中' : item.status === 'completed' ? '已完成' : '已取消/已中止'}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {item.endTime.toLocaleString('zh-CN')}
                        </td>
                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                           {item.status === 'active' && (
                             <button
                               onClick={() => handleCancelTransaction(item.id, 'groupBuy')}
                               className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                             >
                               中止交易
                             </button>
                           )}
                           {item.status === 'completed' && !item.refunded && (
                             <button
                               onClick={() => handleCancelTransaction(item.id, 'groupBuy', true)}
                               className="text-orange-600 dark:text-orange-400 hover:text-orange-900 dark:hover:text-orange-300"
                             >
                               退款
                             </button>
                           )}
                           {item.refunded && (
                             <span className="text-green-600 dark:text-green-400">
                               已退款
                             </span>
                           )}
                         </td>
                      </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </div>
            </section>
          )}
          
          {/* 取消申请管理 */}
          {activeTab === 'cancelRequests' && (
            <section className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">竞拍取消申请</h3>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-750">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          申请ID
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          竞拍项目
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          申请人
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          申请原因
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          状态
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          申请时间
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {cancelRequests.length > 0 ? (
                        cancelRequests.map(request => {
                          // 获取对应的竞拍项目
                          const auction = auctionItems.find(a => a.id === request.auctionId);
                          
                          // 获取状态样式
                          const getStatusStyle = (status: AuctionCancelRequest['status']) => {
                            switch (status) {
                              case 'pending':
                                return { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-200', label: '待处理' };
                              case 'approved':
                                return { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200', label: '已批准' };
                              case 'rejected':
                                return { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-200', label: '已拒绝' };
                              default:
                                return { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', label: '未知' };
                            }
                          };
                          
                          const statusStyle = getStatusStyle(request.status);
                          
                          return (
                            <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                {request.id}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">{auction?.productName || '未知项目'}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">{request.farmerName}</div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-sm text-gray-500 dark:text-gray-400 max-w-xs line-clamp-2">{request.reason}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`${statusStyle.bg} ${statusStyle.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                                  {statusStyle.label}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                {request.createdAt.toLocaleString('zh-CN')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                {request.status === 'pending' ? (
                                  <>
                                    <button
                                      onClick={() => {
                                        if (window.confirm(`确定要批准"${auction?.productName || '未知项目'}"的取消申请吗？此操作将立即取消该竞拍。`)) {
                                          // 更新申请状态
                                          const updatedRequests = cancelRequests.map(r => {
                                            if (r.id === request.id) {
                                              return {
                                                ...r,
                                                status: 'approved',
                                                updatedAt: new Date(),
                                                adminId: user?.id,
                                                adminRemark: '已批准取消竞拍'
                                              };
                                            }
                                            return r;
                                          });
                                          setCancelRequests(updatedRequests);
                                          saveCancelRequestsToLocalStorage(updatedRequests);
                                          
                                          // 更新竞拍状态为已取消
                                          const updatedAuctions = auctionItems.map(a => {
                                            if (a.id === request.auctionId) {
                                              return {
                                                ...a,
                                                status: 'cancelled' as AuctionStatus
                                              };
                                            }
                                            return a;
                                          });
                                          setAuctionItems(updatedAuctions);
                                          
                                          toast.success('取消申请已批准，竞拍已取消');
                                        }
                                      }}
                                      className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 mr-3"
                                    >
                                      批准
                                    </button>
                                    <button
                                      onClick={() => {
                                        const remark = prompt('请输入拒绝原因：');
                                        if (remark !== null) {
                                          if (window.confirm('确定要拒绝此取消申请吗？')) {
                                            // 更新申请状态
                                            const updatedRequests = cancelRequests.map(r => {
                                              if (r.id === request.id) {
                                                return {
                                                  ...r,
                                                  status: 'rejected',
                                                  updatedAt: new Date(),
                                                  adminId: user?.id,
                                                  adminRemark: remark
                                                };
                                              }
                                              return r;
                                            });
                                            setCancelRequests(updatedRequests);
                                            saveCancelRequestsToLocalStorage(updatedRequests);
                                            
                                            toast.success('取消申请已拒绝');
                                          }
                                        }
                                      }}
                                      className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                    >
                                      拒绝
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    onClick={() => {
                                      alert(`申请状态：${statusStyle.label}\n管理员：${request.adminId || '未知'}\n备注：${request.adminRemark || '无'}`);
                                    }}
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                                  >
                                    查看详情
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                            <div className="flex flex-col items-center">
                              <i className="fa-solid fa-calendar-check text-4xl mb-3"></i>
                              <p>暂无取消申请</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
       </main>
       
       {/* 页脚 */}
      <footer className="bg-white dark:bg-gray-800 shadow-inner py-6 mt-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
                     <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center">
                            <i className="fa-solid fa-shield-halved"></i>
                         </div>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">天津农产品信息平台 - 管理端</span>
                </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                平台管理系统，仅供管理员使用
              </p>
            </div>
            
            <div className="flex space-x-6">
              <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                <i className="fa-solid fa-circle-info"></i>
                <span className="ml-1 text-sm">关于系统</span>
              </a>
              <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                <i className="fa-solid fa-question-circle"></i>
                <span className="ml-1 text-sm">帮助中心</span>
              </a>
            </div>
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 mt-6 pt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} 天津农产品信息平台 版权所有
          </div>
        </div>
      </footer>
      
      {/* 聊天窗口 */}
      {showChat && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            {/* 聊天窗口头部 */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">消息中心</h3>
              <button
                onClick={() => setShowChat(false)}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <i className="fa-solid fa-times"></i>
              </button>
            </div>
            
            <div className="flex flex-1 overflow-hidden">
              {/* 聊天内容 */}
              <div className="w-full flex flex-col">
                {selectedConversation ? (
                  <>
                    {/* 聊天头部 */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        {getConversationParticipant(conversations.find(c => c.id === selectedConversation) || { participants: [] })?.avatar ? (
                          <img 
                            src={getConversationParticipant(conversations.find(c => c.id === selectedConversation) || { participants: [] })?.avatar} 
                            alt={getConversationParticipant(conversations.find(c => c.id === selectedConversation) || { participants: [] })?.name} 
                            className="w-full h-full object-cover rounded-full" 
                          />
                        ) : (
                          <i className="fa-solid fa-user text-gray-400"></i>
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {getConversationParticipant(conversations.find(c => c.id === selectedConversation) || { participants: [] })?.name}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {getConversationParticipant(conversations.find(c => c.id === selectedConversation) || { participants: [] })?.role === UserRole.FARMER ? '农户' : '客户'}
                        </p>
                      </div>
                    </div>
                    
                    {/* 聊天消息 */}
                    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900">
                      <div className="space-y-4">
                        {(messages[selectedConversation] || []).map(message => {
                          const isOwnMessage = message.senderId === user?.id;
                          const sender = mockUsers.find(u => u.id === message.senderId);
                          
                          return (
                            <div 
                              key={message.id} 
                              className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                            >
                              <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                                <div className={`p-3 rounded-lg ${
                                  isOwnMessage 
                                    ? 'bg-purple-600 text-white rounded-br-none' 
                                    : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                                }`}>
                                  <p>{message.content}</p>
                                </div>
                                <p className={`text-xs mt-1 ${
                                  isOwnMessage 
                                    ? 'text-right text-purple-400' 
                                    : 'text-left text-gray-500 dark:text-gray-400'
                                }`}>
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                              
                              {!isOwnMessage && (
                                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 mr-2 flex items-center justify-center order-0">
                                  {sender?.avatar ? (
                                    <img 
                                      src={sender.avatar} 
                                      alt={sender.name} 
                                      className="w-full h-full object-cover rounded-full" 
                                    />
                                  ) : (
                                    <i className="fa-solid fa-user text-xs text-gray-400"></i>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    
                    {/* 聊天输入框 */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          placeholder="输入消息..."
                          className="flex-1 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        />
                        <button
                          onClick={handleSendMessage}
                          disabled={!newMessage.trim()}
                          className={`p-2 rounded-lg transition-all ${
                            newMessage.trim()
                              ? 'bg-purple-600 text-white hover:bg-purple-700'
                              : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <i className="fa-solid fa-paper-plane"></i>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">请选择一个会话</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* 用户详情模态框 */}
      {showUserDetail && selectedUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">用户详情</h3>
              <button
                onClick={() => setShowUserDetail(false)}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <i className="fa-solid fa-times"></i>
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mb-4">
                  <img 
                    src={selectedUser.avatar || "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E9%BB%98%E8%AE%A4%E7%94%A8%E6%88%B7%E5%A4%B4%E5%83%8F&sign=f2f599997a053c281bdf248c8bd420dd"}
                    alt={selectedUser.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white">{selectedUser.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">{selectedUser.username}</p>
                <span className={`${getUserRoleStyle(selectedUser.role).bg} ${getUserRoleStyle(selectedUser.role).text} mt-2 text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                  {getUserRoleStyle(selectedUser.role).label}
                </span>
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">用户ID</p>
                  <p className="text-base font-medium text-gray-900 dark:text-white">{selectedUser.id}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">位置</p>
                  <p className="text-base font-medium text-gray-900 dark:text-white">{selectedUser.location || '未知'}</p>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">联系方式</p>
                  <p className="text-base font-medium text-gray-900 dark:text-white">{selectedUser.contactInfo || '未提供'}</p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUserDetail(false)}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  关闭
                </button>
                
         <button
          type="button"
          onClick={() => {
            handleStartConversation(selectedUser);
            setShowUserDetail(false);
          }}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors mr-2"
        >
          发送消息
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`确定要删除用户 ${selectedUser.name} 吗？此操作不可撤销。`)) {
              handleDeleteUser(selectedUser.id);
              setShowUserDetail(false);
            }
          }}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          删除账号
        </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <AIAssistant role="admin" />
     </div>
   );
};

export default AdminDashboard;