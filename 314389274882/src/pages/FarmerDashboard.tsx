import React, { useState, useEffect, useContext } from 'react';
// 导入 mock 数据和工具函数
import { 
  generatePriceData, 
  generateInventory,
  generateAuctionItems,
  generateHistoricalData,
  locations,
  mockUsers,
  getConversationsFromLocalStorage,
  getMessagesFromLocalStorage,
  saveConversationsToLocalStorage,
  saveMessagesToLocalStorage,
  mockConversations,
  mockMessages,
  generateShipments,
  getCancelRequestsFromLocalStorage,
  saveCancelRequestsToLocalStorage
} from '@/mocks/agricultureData';
// 导入类型定义
import { 
  AgriculturePriceData, 
  AgricultureInventory, 
  AuctionItem, 
  AuctionType,
  Conversation,
  Message,
  Shipment,
  ShipmentStatus,
  AuctionCancelRequest
} from '@/types/agriculture';
import PriceCard from '@/components/PriceCard';
import PriceChart from '@/components/PriceChart';
import RoutePlanner from '@/components/RoutePlanner';
import CategoryFilter from '@/components/CategoryFilter';
import AuctionList from '@/components/AuctionList';
import AuctionDetail from '@/components/AuctionDetail';
import { useTheme } from '@/hooks/useTheme';
import { AuthContext } from '@/contexts/authContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import AIAssistant from '@/components/AIAssistant';

// 货物追踪组件
const ShipmentTracker: React.FC = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const { user } = useContext(AuthContext);
  
  useEffect(() => {
    // 生成模拟的货物运输数据
    const mockShipments = generateShipments(user?.id || '');
    setShipments(mockShipments);
    setSelectedShipment(mockShipments[0] || null);
  }, [user]);
  
  // 获取货物状态样式
  const getShipmentStatusStyle = (status: ShipmentStatus) => {
    switch (status) {
      case 'pending':
        return { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-200', label: '待发货' };
      case 'in_transit':
        return { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-200', label: '运输中' };
      case 'delivered':return { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200', label: '已送达' };
      case 'delayed':
        return { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-200', label: '已延迟' };
      default:
        return { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', label: '未知' };
    }
  };
  
  // 渲染简化的地图
  const renderSimpleMap = () => {
    if (!selectedShipment) return null;
    
    return (
      <div className="relative bg-gray-100 dark:bg-gray-700 rounded-lg h-64 mb-4 overflow-hidden">
        {/* 简单模拟地图背景 */}
        <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
          {Array.from({ length: 64 }).map((_, i) => (
            <div 
              key={i} 
              className="border border-gray-200 dark:border-gray-600"
            />
          ))}
        </div>
        
        {/* 起点和终点标记 */}
        <div className="absolute" style={{ 
          top: '20%', 
          left: '20%',
          transform: 'translate(-50%, -50%)'
        }}>
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">起</div>
          <div className="mt-1 text-xs text-center whitespace-nowrap">{selectedShipment.startLocation}</div>
        </div>
        
        <div className="absolute" style={{ 
          top: '80%', 
          left: '80%',
          transform: 'translate(-50%, -50%)'
        }}>
          <div className={`w-6 h-6 ${selectedShipment.status === 'delivered' ? 'bg-green-500' : 'bg-red-500'} rounded-full flex items-center justify-center text-white font-bold`}>终</div>
          <div className="mt-1 text-xs text-center whitespace-nowrap">{selectedShipment.endLocation}</div>
        </div>
        
        {/* 路线 */}
        <svg className="absolute inset-0 w-full h-full">
          <path
            d="M 60,20 C 100,40 180,30 220,80 C 240,120 260,160 280,200"
            fill="none"
            stroke={selectedShipment.status === 'delivered' ? "#10b981" : "#3b82f6"}
            strokeWidth={2}
            strokeDasharray="5,5"
          />
        </svg>
        
        {/* 当前位置标记 */}
        {selectedShipment.status === 'in_transit' && (
          <div className="absolute" style={{ 
            top: '50%', 
            left: '50%',
            transform: 'translate(-50%, -50%)'
          }}>
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white">
              <i className="fa-solid fa-truck"></i>
            </div>
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              当前位置
            </div>
          </div>
        )}
      </div>
    );
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mt-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* 左侧：货物列表 */}
        <div className="md:w-1/3">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">我的货物运输</h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {shipments.map(shipment => {
              const statusStyle = getShipmentStatusStyle(shipment.status);
              const isSelected = selectedShipment?.id === shipment.id;
              
              return (
                <div
                  key={shipment.id}
                  className={cn(
                    'bg-gray-50 dark:bg-gray-750 p-3 rounded-lg cursor-pointer transition-all',
                    isSelected && 'border-2 border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                  )}
                  onClick={() => setSelectedShipment(shipment)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">{shipment.productName}</h4>
                    <span className={`${statusStyle.bg} ${statusStyle.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                      {statusStyle.label}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                    {shipment.startLocation} → {shipment.endLocation}
                  </div>
                  
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      数量: {shipment.quantity} {shipment.unit}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      运单号: {shipment.trackingNumber}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* 右侧：货物详情 */}
        <div className="md:w-2/3">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">货物详情</h3>
          
          {selectedShipment ? (
            <>
              {/* 地图 */}
              {renderSimpleMap()}
              
              {/* 货物信息 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">货物名称</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedShipment.productName}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">货物数量</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedShipment.quantity} {selectedShipment.unit}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">运单号</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedShipment.trackingNumber}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">运输状态</p>
                  <p className="text-base font-semibold">
                    <span className={`${getShipmentStatusStyle(selectedShipment.status).bg} ${getShipmentStatusStyle(selectedShipment.status).text} inline-flex text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                      {getShipmentStatusStyle(selectedShipment.status).label}
                    </span>
                  </p>
                </div>
              </div>
              
              {/* 运输信息 */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">运输信息</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">物流公司</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.carrier}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">司机姓名</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.driverName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">车牌号</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.vehicleNumber}</p>
                  </div>
                </div>
              </div>
              
              {/* 时间信息 */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">时间信息</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">发货时间</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.startTime.toLocaleString('zh-CN')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">预计送达</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedShipment.estimatedDeliveryTime ? selectedShipment.estimatedDeliveryTime.toLocaleString('zh-CN') : '未确定'}
                    </p>
                  </div>
                  {selectedShipment.actualDeliveryTime && (
                    <div className="md:col-span-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">实际送达</p>
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">{selectedShipment.actualDeliveryTime.toLocaleString('zh-CN')}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* 运输轨迹 */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">运输轨迹</h4>
                <div className="space-y-4">
                  {selectedShipment.trackingPoints.map((point, index) => {
                    const isLast = index === selectedShipment.trackingPoints.length - 1;
                    return (
                      <div key={point.id} className="flex">
                        <div className="mr-4 flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${isLast ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                          {!isLast && (
                            <div className="w-0.5 h-full bg-blue-200 dark:bg-blue-700 mt-1"></div>
                          )}
                        </div>
                        <div className="flex-1 pb-6">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{point.location}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{point.timestamp.toLocaleString('zh-CN')}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-96">
              <i className="fa-solid fa-truck-fast text-gray-400 text-4xl mb-4"></i>
              <p className="text-gray-500 dark:text-gray-400">请选择一个货物查看详情</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FarmerDashboard: React.FC = () => {
  const [priceData, setPriceData] = useState<AgriculturePriceData[]>([]);
  const [inventoryData, setInventoryData] = useState<AgricultureInventory[]>([]);
  const [auctionData, setAuctionData] = useState<AuctionItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<AgriculturePriceData | null>(null);
  const [selectedAuction, setSelectedAuction] = useState<AuctionItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  const [showAddAuctionForm, setShowAddAuctionForm] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [showCancelRequestModal, setShowCancelRequestModal] = useState(false);
  const [currentAuctionForCancel, setCurrentAuctionForCancel] = useState<AuctionItem | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // 检查用户是否已登录且是农户
  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'farmer') {
      navigate('/login');
    }
  }, [isAuthenticated, user, navigate]);
  
  // 为了支持从 AuctionDetail 组件触发取消申请模态框，添加方法到window对象
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__farmerDashboardComponent = {
        openCancelAuctionModal: (auction: AuctionItem) => {
          setCurrentAuctionForCancel(auction);
          setShowCancelRequestModal(true);
        }
      };
      
      return () => {
        if (typeof window !== 'undefined') {
          (window as any).__farmerDashboardComponent = null;
        }
      };
    }
  }, []);
  
  // 获取所有分类
  const categories = Array.from(new Set(priceData.map(item => item.category)));
  
  // 过滤后的产品数据
  const filteredProducts = selectedCategory === 'all' 
    ? priceData 
    : priceData.filter(item => item.category === selectedCategory);

  // 初始化数据
  useEffect(() => {
    const data = generatePriceData();
    setPriceData(data);
    setSelectedProduct(data[0] || null);
    setInventoryData(generateInventory());
    
    // 初始化竞拍数据
    const auctionItems = generateAuctionItems();
    setAuctionData(auctionItems);
    setSelectedAuction(auctionItems[0] || null);
    
    // 初始化会话和消息数据
    const savedConversations = getConversationsFromLocalStorage();
    const savedMessages = getMessagesFromLocalStorage();
    setConversations(savedConversations);
    setMessages(savedMessages);
  }, []);
  
  // 当选中产品变化时，更新历史数据
  useEffect(() => {
    if (selectedProduct) {
      const data = generateHistoricalData(selectedProduct.name);
      setHistoricalData(data);
    }
  }, [selectedProduct]);
  
  // 刷新数据
  const refreshData = () => {
    const newData = generatePriceData();
    setPriceData(newData);
    setInventoryData(generateInventory());
    
    // 如果当前选中的产品还存在于新数据中，保持选中状态
    if (selectedProduct) {
      const updatedProduct = newData.find(item => item.name === selectedProduct.name);
      if (updatedProduct) {
        setSelectedProduct(updatedProduct);
        setHistoricalData(generateHistoricalData(updatedProduct.name));
      } else {
        setSelectedProduct(newData[0] || null);
        setHistoricalData(newData.length > 0 ? generateHistoricalData(newData[0].name) : []);
      }
    }
    
    // 刷新竞拍数据
    const newAuctionData = generateAuctionItems();
    setAuctionData(newAuctionData);
    
    // 如果当前选中的竞拍还存在于新数据中，保持选中状态
    if (selectedAuction) {
      const updatedAuction = newAuctionData.find(item => item.id === selectedAuction.id);
      if (updatedAuction) {
        setSelectedAuction(updatedAuction);
      } else {
        setSelectedAuction(newAuctionData[0] || null);
      }
    }
    
    toast.success('数据已刷新');
  };
  
  // 处理竞拍选择
  const handleSelectAuction = (auction: AuctionItem) => {
    setSelectedAuction(auction);
  };
  
  // 处理出价
  const handlePlaceBid = (auctionId: string, bidAmount: number) => {
    // 更新竞拍数据中的当前价格
    setAuctionData(prev => prev.map(auction => 
      auction.id === auctionId 
        ? { ...auction, currentPrice: bidAmount } 
        : auction
    ));
    
    // 如果当前选中的竞拍就是出价的竞拍，也更新选中的竞拍
    if (selectedAuction?.id === auctionId) {
      setSelectedAuction(prev => prev ? { ...prev, currentPrice: bidAmount } : null);
    }
  };

  // 表单状态
  const [auctionForm, setAuctionForm] = useState({
    productName: '',
    productCategory: '蔬菜',
    description: '',
    quantity: 100,
    unit: '公斤',
    startingPrice: 10,
    increment: 1,
    auctionType: AuctionType.STANDARD,
    locationId: locations[0].id,
    minPrice: 5,
    priceDecrementRate: 0.5,
    startTime: new Date().toISOString().split('T')[0] + 'T' + new Date().toTimeString().split(' ')[0],
    endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T' + new Date(Date.now() + 24 * 60 * 60 * 1000).toTimeString().split(' ')[0],
    imageFile: null as File | null
  });
  
  // 图片预览URL状态
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  // 处理表单输入变化
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setAuctionForm(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'startingPrice' || name === 'increment' || name === 'minPrice' || name === 'priceDecrementRate' 
        ? parseFloat(value) || 0 
        : value
    }));
  };
  
  // 处理图片上传变化
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAuctionForm(prev => ({
        ...prev,
        imageFile: file
      }));
      
      // 创建图片预览URL
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreviewUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // 预定义的产品名称和类别对应关系
  const productCategoryMap: Record<string, string> = {
    '有机大白菜': '蔬菜',
    '新鲜西红柿': '蔬菜',
    '优质黄瓜': '蔬菜',
    '红富士苹果': '水果',
    '进口香蕉': '水果',
    '东北大米': '粮食',
    '优质小麦': '粮食',
    '散养猪肉': '肉类',
    '黄牛肉': '肉类',
    '新鲜鲤鱼': '水产'
  };

  // 提交新竞拍项目
  const handleSubmitAuction = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!auctionForm.productName || !auctionForm.description) {
      toast.error('请填写完整信息');
      return;
    }
    
    // 验证是否上传了图片
    if (!auctionForm.imageFile) {
      toast.error('请上传产品照片');
      return;
    }
    
    // 检查产品名称是否在预定义列表中，如果是则自动匹配类别
    let productCategory = auctionForm.productCategory;
    if (productCategoryMap[auctionForm.productName]) {
      productCategory = productCategoryMap[auctionForm.productName];
    }
    
    // 生成产品图片URL
    // 注意：在实际应用中，这里应该上传文件到服务器并获取URL
    // 由于我们是模拟环境，这里使用一个固定的图片URL
    const imagePrompt = `${auctionForm.productName} 新鲜农产品 高清照片`;
    const imageUrl = `https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=${encodeURIComponent(imagePrompt)}`;
    
    // 创建新竞拍项目
    const newAuction: AuctionItem = {
      id: `auction-${Date.now()}`,
      productId: `product-${Date.now()}`,
      productName: auctionForm.productName,
      productCategory: productCategory,
      description: auctionForm.description,
      quantity: auctionForm.quantity,
      unit: auctionForm.unit,
      startingPrice: auctionForm.startingPrice,
      currentPrice: auctionForm.startingPrice,
      increment: auctionForm.increment,
      startTime: new Date(auctionForm.startTime),
      endTime: new Date(auctionForm.endTime),
      status: 'upcoming',
      sellerId: user?.id || 'unknown',
      sellerName: user?.name || '未知农户',
      locationId: auctionForm.locationId,
      imageUrl,
      auctionType: auctionForm.auctionType,
      minPrice: auctionForm.auctionType === AuctionType.DESCENDING ? auctionForm.minPrice : undefined,
      priceDecrementRate: auctionForm.auctionType === AuctionType.DESCENDING ? auctionForm.priceDecrementRate : undefined
    };
    
    // 添加到竞拍列表
    setAuctionData(prev => [newAuction, ...prev]);
    
    // 关闭表单
    setShowAddAuctionForm(false);
    
    // 重置表单
    setAuctionForm({
      productName: '',
      productCategory: '蔬菜',
      description: '',
      quantity: 100,
      unit: '公斤',
      startingPrice: 10,
      increment: 1,
      auctionType: AuctionType.STANDARD,
      locationId: locations[0].id,
      minPrice: 5,
      priceDecrementRate: 0.5,
      startTime: new Date().toISOString().split('T')[0] + 'T' + new Date().toTimeString().split(' ')[0],
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0] + 'T' + new Date(Date.now() + 24 * 60 * 60 * 1000).toTimeString().split(' ')[0],
      imageFile: null
    });
    
    // 重置图片预览
    setImagePreviewUrl(null);
    
    toast.success('竞拍项目创建成功！');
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

  // 获取会话对方用户信息
  const getConversationParticipant = (conversation: Conversation) => {
    const participantId = conversation.participants.find(id => id !== user?.id);
    return mockUsers.find(u => u.id === participantId);
  };

  return (
  <div>
  <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 ${theme}`}>
        {/* 顶部导航栏 */}
        <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
               <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center">
                    <i className="fa-solid fa-seedling"></i>
                 </div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">天津农产品信息平台 - 农户端</h1>
              </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={refreshData}
                className="flex items-center px-3 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-200 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
              >
                <i className="fa-solid fa-arrows-rotate mr-2"></i>
                <span className="text-sm">刷新数据</span>
              </button>
              
              <button
                onClick={() => setShowAddAuctionForm(true)}
                className="flex items-center px-3 py-1.5 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-200 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
              >
                <i className="fa-solid fa-plus mr-2"></i>
                <span className="text-sm">发布竞拍</span>
              </button>
              
              <button
                onClick={() => setShowChat(!showChat)}
                className="relative p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                aria-label="Messages"
              >
                <i className="fa-solid fa-comment-dots"></i>
                {conversations.some(c => c.unreadCount > 0) && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                    {conversations.reduce((sum, c) => sum + c.unreadCount, 0)}
                  </span>
                )}
              </button>
              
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
          {/* 网站介绍卡片 */}
          <div className="bg-gradient-to-r from-green-500 to-blue-500 dark:from-green-700 dark:to-blue-700 rounded-xl shadow-lg p-6 text-white mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div className="mb-4 md:mb-0">
                <h2 className="text-2xl font-bold mb-2">农户信息管理平台</h2>
                <p className="text-blue-50 dark:text-blue-100">
                  欢迎回来，{user?.name}！您可以在这里发布您的农产品，管理竞拍项目，查看市场价格和跟踪货物运输状态。
                </p>
              </div>
              <div className="flex flex-col items-start md:items-end">
                <div className="text-right">
                  <p className="text-sm opacity-80">数据更新时间</p>
                  <p className="font-medium">{new Date().toLocaleString('zh-CN')}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* 竞拍交易区域 */}
          <section className="mb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  我的竞拍项目
                </h2>
                <p className="text-gray-500 dark:text-gray-400">
                  查看和管理您发布的农产品竞拍项目
                </p>
              </div>
              <div className="mt-2 md:mt-0">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-2 inline-flex">
                  <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">竞拍项目:</span>
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{auctionData.length}</span>
                </div>
              </div>
            </div>
            
               {/* 竞拍列表区域 - 只显示当前农户的竞拍项目 */}
               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mb-6">
                 <AuctionList
                   onSelectAuction={handleSelectAuction}
                   selectedAuctionId={selectedAuction?.id || null}
                   farmerOnly={true}
                   currentFarmerId={user?.id}
                   currentFarmerName={user?.name}
                   customAuctions={auctionData}
                 />
               </div>
             
             {/* 竞拍详情区域 - 当选择竞拍后显示 */}
             {selectedAuction && (
               <AuctionDetail
                 auction={selectedAuction}
                 onPlaceBid={handlePlaceBid}
               />
             )}
          </section>
          
          {/* 农产品价格区域 */}
          <section className="mb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  农产品实时价格
                </h2>
                <p className="text-gray-500 dark:text-gray-400">天津地区农产品市场实时成交价格数据，帮助您了解市场行情
                </p>
              </div>
              <div className="mt-2 md:mt-0">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-2 inline-flex">
                  <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">产品数量:</span>
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{filteredProducts.length}</span>
                </div>
              </div>
            </div>
            
            {/* 分类筛选 */}
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
            
            {/* 产品卡片网格 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <PriceCard
                  key={product.id}
                  data={product}
                  isSelected={selectedProduct?.id === product.id}
                  onClick={() => {
                    setSelectedProduct(product);
                    setHistoricalData(generateHistoricalData(product.name));
                  }}
                />
              ))}
            </div>
            
            {/* 价格趋势图表 */}
            {selectedProduct && historicalData.length > 0 && (
              <PriceChart
                data={historicalData}
                productName={selectedProduct.name}
                unit={selectedProduct.unit}
              />
            )}
          </section>
          
          {/* 运输路线规划区域 */}
          <section className="mb-12">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                北斗卫星定位运输路线规划
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                基于北斗卫星定位系统，规划农产品最佳运输路线
              </p>
            </div>
            
            <RoutePlanner />
          </section>
          
          {/* 库存信息区域 */}
          <section>
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                农产品库存信息
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                天津主要农产品库存情况
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-750">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        产品名称
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        库存数量
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        存储地点
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        新鲜度
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        更新时间
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {inventoryData.map((inventory, index) => (
                      <tr key={inventory.id} className={index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-750'}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {inventory.productName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {inventory.quantity} {inventory.unit}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {/* 这里简化处理，实际应用中应该根据locationId查询对应的地点名称 */}
                          天津{index % 5 === 0 ? '西青区' : index % 5 === 1 ? '北辰区' : index % 5 === 2 ? '东丽区' : index % 5 === 3 ? '津南区' : '武清区'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                              <div 
                                className={`h-2.5 rounded-full ${inventory.freshness > 90 ? 'bg-green-500' : inventory.freshness > 70 ? 'bg-yellow-500' : 'bg-orange-500'}`} 
                                style={{ width: `${inventory.freshness}%` }}
                              ></div>
                            </div>
                            <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">{inventory.freshness}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {new Date(inventory.lastUpdated).toLocaleTimeString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
           </section>
          
           {/* 货物运输追踪区域 */}
           <section className="mb-12">
             <div className="mb-4">
               <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                 货物运输追踪
               </h2>
               <p className="text-gray-500 dark:text-gray-400">
                 实时跟踪您的农产品运输状态，基于北斗卫星定位系统
               </p>
             </div>
             
             {/* ShipmentTracker 组件已经在文件顶部定义 */}
             <ShipmentTracker />
           </section>
        </main>
      
        {/* 页脚 */}
        <footer className="bg-white dark:bg-gray-800 shadow-inner py-6 mt-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="mb-4 md:mb-0">
                     <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center">
                          <i className="fa-solid fa-seedling"></i>
                        </div>
                      <span className="text-gray-700 dark:text-gray-300 font-medium">天津农产品信息平台</span>
                    </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  提供天津地区农产品实时价格、竞拍交易和运输路线规划服务
                </p>
              </div>
              
              <div className="flex space-x-6">
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                  <i className="fa-solid fa-circle-info"></i>
                  <span className="ml-1 text-sm">关于我们</span>
                </a>
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                  <i className="fa-solid fa-question-circle"></i>
                  <span className="ml-1 text-sm">帮助中心</span>
                </a>
                <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                  <i className="fa-solid fa-envelope"></i>
                  <span className="ml-1 text-sm">联系我们</span>
                </a>
              </div>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 mt-6 pt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              © {new Date().getFullYear()} 天津农产品信息平台 版权所有
            </div>
          </div>
        </footer>
        
        {/* 添加竞拍项目表单模态框 */}
        {showAddAuctionForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">发布竞拍项目</h3>
                <button
                  onClick={() => setShowAddAuctionForm(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <i className="fa-solid fa-times text-lg"></i>
                </button>
              </div>
              
              <form onSubmit={handleSubmitAuction} className="p-6 space-y-6">
  {/* 产品名称 */}
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      产品名称
    </label>
    <input
      type="text"
      name="productName"
      value={auctionForm.productName}
      onChange={handleFormChange}
      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
      placeholder="请输入产品名称，例如：有机大白菜、新鲜西红柿、红富士苹果等"
      required
    />
    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
      系统会根据您输入的产品名称自动匹配对应的类别
    </p>
  </div>
  
  {/* 产品照片上传 */}
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      产品照片 <span className="text-red-500">*</span>
    </label>
    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg bg-gray-50 dark:bg-gray-800">
      <div className="space-y-1 text-center">
        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="flex text-sm text-gray-600 dark:text-gray-400">
          <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-700 rounded-md font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500 dark:focus-within:ring-offset-gray-800">
            <span>上传图片</span>
            <input id="file-upload" name="imageFile" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
          </label>
          <p className="pl-1">或拖放图片</p>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-500">
          JPG, PNG 格式，最大 10MB
        </p>
      </div>
    </div>
    
    {/* 图片预览 */}
    {imagePreviewUrl && (
      <div className="mt-4 flex justify-center">
        <div className="relative">
          <img 
            src={imagePreviewUrl} 
            alt="产品预览" 
            className="h-48 w-auto object-cover rounded-lg shadow-md"
          />
          <button
            onClick={() => {
              setImagePreviewUrl(null);
              setAuctionForm(prev => ({ ...prev, imageFile: null }));
              // 重置文件输入
              const fileInput = document.getElementById('file-upload') as HTMLInputElement;
              if (fileInput) fileInput.value = '';
            }}
            className="absolute -top-2 -right-2 bg-white dark:bg-gray-800 rounded-full p-1 shadow-md text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400"
          >
            <i className="fa-solid fa-times"></i>
          </button>
        </div>
      </div>
    )}
  </div>
                
                {/* 产品类别 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    产品类别
                  </label>
                  <select
                    name="productCategory"
                    value={auctionForm.productCategory}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  >
                    <option value="蔬菜">蔬菜</option>
                    <option value="水果">水果</option>
                    <option value="粮食">粮食</option><option value="肉类">肉类</option>
                    <option value="水产">水产</option>
                  </select>
                </div>
                
                {/* 产品描述 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    产品描述
                  </label>
                  <textarea
                    name="description"
                    value={auctionForm.description}
                    onChange={handleFormChange}
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    placeholder="请描述产品的特点、品质等信息"
                    required
                  />
                </div>
                
                {/* 数量和单位 */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      数量
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={auctionForm.quantity}
                      onChange={handleFormChange}
                      min="1"
                      step="1"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      单位
                    </label>
                    <select
                      name="unit"
                      value={auctionForm.unit}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    >
                      <option value="公斤">公斤</option>
                      <option value="吨">吨</option>
                      <option value="箱">箱</option>
                      <option value="件">件</option>
                    </select>
                  </div>
                </div>
                
                {/* 起拍价和加价幅度 */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      起拍价 (元)
                    </label>
                    <input
                      type="number"
                      name="startingPrice"
                      value={auctionForm.startingPrice}
                      onChange={handleFormChange}
                      min="0"
                      step="0.1"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      加价幅度 (元)
                    </label>
                    <input
                      type="number"
                      name="increment"
                      value={auctionForm.increment}
                      onChange={handleFormChange}
                      min="0.1"
                      step="0.1"
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      required
                    />
                  </div>
                </div>
                
                {/* 竞拍类型 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    竞拍类型
                  </label>
                  <select
                    name="auctionType"
                    value={auctionForm.auctionType}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  >
                    <option value={AuctionType.STANDARD}>标准竞拍</option>
                    <option value={AuctionType.DESCENDING}>降价竞拍</option>
                  </select>
                </div>
                
                {/* 降价竞拍特有字段 */}
                {auctionForm.auctionType === AuctionType.DESCENDING && (
                  <div className="grid grid-cols-2 gap-4 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        最低价格 (元)
                      </label>
                      <input
                        type="number"
                        name="minPrice"
                        value={auctionForm.minPrice}
                        onChange={handleFormChange}
                        min="0"
                        step="0.1"
                        className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        降价速率 (元/分钟)
                      </label>
                      <input
                        type="number"
                        name="priceDecrementRate"
                        value={auctionForm.priceDecrementRate}
                        onChange={handleFormChange}
                        min="0.01"
                        step="0.1"
                        className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                )}
                
                {/* 存储地点 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    存储地点
                  </label>
                  <select
                    name="locationId"
                    value={auctionForm.locationId}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  >
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>
                        {location.name} - {location.address}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* 时间设置 */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      开始时间
                    </label>
                    <input
                      type="datetime-local"
                      name="startTime"
                      value={auctionForm.startTime}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      结束时间
                    </label>
                    <input
                      type="datetime-local"
                      name="endTime"
                      value={auctionForm.endTime}
                      onChange={handleFormChange}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      required
                    />
                  </div>
                </div>
                
                {/* 提交按钮 */}
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddAuctionForm(false)}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    取消
                  </button>
                  
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    发布竞拍项目
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        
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
                {/* 会话列表 */}
                <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
                  <div className="p-4 bg-gray-50 dark:bg-gray-750">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="搜索消息..."
                        className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      />
                      <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    {conversations.map(conversation => {
                      const participant = getConversationParticipant(conversation);
                      const isSelected = conversation.id === selectedConversation;
                      
                      return (
                        <div
                          key={conversation.id}
                          className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors ${
                            isSelected ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                          }`}
                          onClick={() => setSelectedConversation(conversation.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                {participant?.avatar ? (
                                  <img src={participant.avatar} alt={participant.name} className="w-full h-full object-cover rounded-full" />
                                ) : (
                                  <i className="fa-solid fa-user text-gray-400"></i>
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">{participant?.name}</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[120px]">
                                  {conversation.lastMessage?.content || '暂无消息'}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {conversation.lastMessage && new Date(conversation.lastMessage.timestamp).toLocaleTimeString()}
                              </p>
                              {conversation.unreadCount > 0 && (
                                <span className="inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full mt-1">
                                  {conversation.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* 聊天内容 */}
                <div className="w-2/3 flex flex-col">
                  {selectedConversation ? (
                    <>
                      {/* 聊天头部 */}
                      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                          {getConversationParticipant(conversations.find(c => c.id === selectedConversation) || mockConversations[0])?.avatar ? (
                            <img 
                              src={getConversationParticipant(conversations.find(c => c.id === selectedConversation) || mockConversations[0])?.avatar} 
                              alt={getConversationParticipant(conversations.find(c => c.id === selectedConversation) || mockConversations[0])?.name} 
                              className="w-full h-full object-cover rounded-full" 
                            />
                          ) : (
                            <i className="fa-solid fa-user text-gray-400"></i>
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {getConversationParticipant(conversations.find(c => c.id === selectedConversation) || mockConversations[0])?.name}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">在线</p>
                        </div>
                      </div>
                      
                      {/* 聊天消息 */}
                      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900">
                        <div className="space-y-4">
                          {(messages[selectedConversation] || []).map(message => {
                            const isOwnMessage = message.senderId === user?.id;
                            
                            return (
                              <div 
                                key={message.id} 
                                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                              >
                                <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                                  <div className={`p-3 rounded-lg ${
                                    isOwnMessage 
                                      ? 'bg-blue-600 text-white rounded-br-none' 
                                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                                  }`}>
                                    <p>{message.content}</p>
                                  </div>
                                  <p className={`text-xs mt-1 ${
                                    isOwnMessage 
                                      ? 'text-right text-blue-400' 
                                      : 'text-left text-gray-500 dark:text-gray-400'
                                  }`}>
                                    {new Date(message.timestamp).toLocaleTimeString()}
                                  </p>
                                </div>
                                
                                {!isOwnMessage && (
                                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 mr-2 flex items-center justify-center order-0">
                                    {mockUsers.find(u => u.id === message.senderId)?.avatar ? (
                                      <img 
                                        src={mockUsers.find(u => u.id === message.senderId)?.avatar} 
                                        alt={mockUsers.find(u => u.id === message.senderId)?.name} 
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
                                ? 'bg-blue-600 text-white hover:bg-blue-700'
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
      </div>
       <AIAssistant role="farmer" />
      {/* 申请取消竞拍模态框 */}
      {showCancelRequestModal && currentAuctionForCancel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">申请取消竞拍</h3>
              <button
                onClick={() => {
                  setShowCancelRequestModal(false);
                  setCurrentAuctionForCancel(null);
                  setCancelReason('');
                }}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <i className="fa-solid fa-times text-lg"></i>
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 dark:text-white mb-1">竞拍项目: {currentAuctionForCancel.productName}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">当前价格: {currentAuctionForCancel.currentPrice} 元/{currentAuctionForCancel.unit}</p>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  取消原因 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="请详细说明申请取消竞拍的原因..."
                  required
                />
              </div>
              
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => {
                    setShowCancelRequestModal(false);
                    setCurrentAuctionForCancel(null);
                    setCancelReason('');
                  }}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  取消
                </button>
                
                <button
                  onClick={() => {
                    if (!cancelReason.trim() || !user) return;
                    
                    // 创建取消申请
                    const cancelRequest: AuctionCancelRequest = {
                      id: `cancel-request-${Date.now()}`,
                      auctionId: currentAuctionForCancel.id,
                      farmerId: user.id,
                      farmerName: user.name || '未知农户',
                      reason: cancelReason.trim(),
                      status: 'pending',
                      createdAt: new Date()
                    };
                    
                    // 获取现有申请
                    const existingRequests = getCancelRequestsFromLocalStorage();
                    
                    // 添加新申请
                    const updatedRequests = [...existingRequests, cancelRequest];
                    
                    // 保存到localStorage
                    saveCancelRequestsToLocalStorage(updatedRequests);
                    
                    // 显示成功提示
                    toast.success('取消竞拍申请已提交，请等待管理员审核');
                    
                    // 关闭模态框
                    setShowCancelRequestModal(false);
                    setCurrentAuctionForCancel(null);
                    setCancelReason('');
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  提交申请
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerDashboard;