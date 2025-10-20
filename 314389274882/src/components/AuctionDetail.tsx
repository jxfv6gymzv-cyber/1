import React, { useState, useEffect } from 'react';
import { AuctionItem, BidRecord, AuctionType } from '@/types/agriculture';
import { generateBidRecords, productInfoMap } from '@/mocks/agricultureData';
import { locations } from '@/mocks/agricultureData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface AuctionDetailProps {
  auction: AuctionItem;
  onPlaceBid: (auctionId: string, bidAmount: number) => void;
}

// 根据产品名称获取默认匹配的图片
const getDefaultImageForProduct = (productName: string): string => {
  // 查找产品信息
  const productInfo = Object.entries(productInfoMap).find(([name, _]) => 
    name.includes(productName) || productName.includes(name)
  );
  
  if (productInfo) {
    return productInfo[1].imageUrl;
  }
  
  // 如果没有找到匹配的产品，根据类别选择默认图片
  if (productName.includes('白菜') || productName.includes('蔬菜')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%9C%89%E6%9C%BA%E5%A4%A7%E7%99%BD%E8%8F%9C%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=45c20d7ddebdfad9d6a9485f760a695b";
  } else if (productName.includes('西红柿')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%96%B0%E9%B2%9C%E8%A5%BF%E7%BA%A2%E6%9F%BF%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=067a910fb57157dbf68bb9bb92a3af24";
  } else if (productName.includes('瓜') || productName.includes('黄瓜')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%BC%98%E8%B4%A8%E9%BB%84%E7%93%B6%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=9064a7fe49fa3355119c04e8f11206b5";
  } else if (productName.includes('苹果')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E7%BA%A2%E5%AF%8C%E5%A3%AB%E8%8B%B9%E6%9E%9C%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=d911af9f2f3f33536ae4be94eb5aa00a";
  } else if (productName.includes('香蕉')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%BF%9B%E5%8F%A3%E9%A6%99%E8%95%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=b7831160b0bfc77c98a187b8f0d3d21b";
  } else if (productName.includes('米') || productName.includes('粮食')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%9C%E5%8C%97%E5%A4%A7%E7%B1%B3%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=5f7ac94fdcdd7eef90d95335de1eedbb";
  } else if (productName.includes('肉') || productName.includes('猪')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%95%A3%E5%85%BB%E7%8C%AA%E8%82%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=7a01f3d2b2bcd3c5104d53c51a1f17b1";
  } else if (productName.includes('鱼') || productName.includes('水产')) {
    return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%96%B0%E9%B2%9C%E9%B2%A5%E9%B1%BC%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=28ddd30852d33f75e77a8795bb44164d";
  }
  
  // 通用默认图片
  return "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%8C%9C%E8%8F%9C%20%E6%B0%91%E8%8D%9A%E4%BA%A7%E5%93%81&sign=11f3a7237f60d977f484cfcd34f9e388";
};

const AuctionDetail: React.FC<AuctionDetailProps> = ({ auction, onPlaceBid }) => {
  const [bidRecords, setBidRecords] = useState<BidRecord[]>([]);
  const [bidAmount, setBidAmount] = useState<number>(parseFloat((auction.currentPrice + auction.increment).toFixed(2)));
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [currentPrice, setCurrentPrice] = useState<number>(auction.currentPrice);
  
  // 获取竞拍地点信息
  const location = locations.find(loc => loc.id === auction.locationId);
  
  // 初始化出价记录
  useEffect(() => {
    const records = generateBidRecords(auction.id, 8);
    setBidRecords(records);
    
    // 如果有出价记录，更新当前最高价
    if (records.length > 0 && auction.auctionType !== AuctionType.DESCENDING) {
      const maxBid = Math.max(...records.map(record => record.bidAmount));
      if (maxBid > auction.currentPrice) {
        setBidAmount(parseFloat((maxBid + auction.increment).toFixed(2)));
        setCurrentPrice(maxBid);
      }
    }
  }, [auction.id, auction.currentPrice, auction.increment, auction.auctionType]);
  
  // 更新倒计时和降价竞拍的当前价格
  useEffect(() => {
    if (auction.status !== 'active') return;
    
    const updateCountdownAndPrice = () => {
      const now = new Date();
      const diff = auction.endTime.getTime() - now.getTime();
      
      if (diff > 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
      
      // 更新降价竞拍的当前价格
      if (auction.auctionType === AuctionType.DESCENDING && auction.minPrice !== undefined && auction.priceDecrementRate !== undefined) {
        const elapsedMinutes = (now.getTime() - auction.startTime.getTime()) / (1000 * 60);
        const priceDrop = Math.min(elapsedMinutes * auction.priceDecrementRate, auction.startingPrice - auction.minPrice);
        const newPrice = parseFloat((auction.startingPrice - priceDrop).toFixed(2));
        setCurrentPrice(newPrice);
        setBidAmount(newPrice);
      }
    };
    
    // 初始更新
    updateCountdownAndPrice();
    
    // 每秒更新一次
    const interval = setInterval(updateCountdownAndPrice, 1000);
    
    return () => clearInterval(interval);
  }, [auction]);
  
  // 处理出价
  const handlePlaceBid = async () => {
    if (auction.status !== 'active') {
      toast.warning('该竞拍已结束或尚未开始，无法出价');
      return;
    }
    
    if (auction.auctionType === AuctionType.STANDARD) {
      // 标准竞拍的出价规则
      if (bidAmount <= currentPrice) {
        toast.warning('出价必须高于当前价格');
        return;
      }
      
      if (bidAmount < currentPrice + auction.increment) {
        toast.warning(`出价必须至少比当前价格高${auction.increment}元`);
        return;
      }
    } else if (auction.auctionType === AuctionType.DESCENDING) {
      // 降价竞拍的出价规则
      if (bidAmount > currentPrice) {
        toast.warning('出价不能高于当前价格');
        return;
      }
    }
    
    setIsSubmitting(true);
    
    try {
      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 提交出价
      onPlaceBid(auction.id, bidAmount);
      
      // 添加新的出价记录
      const newBid: BidRecord = {
        id: `bid-${auction.id}-${Date.now()}`,
        auctionId: auction.id,
        bidderId: 'current-user',
        bidderName: '当前用户',
        bidAmount,
        bidTime: new Date()
      };
      
      setBidRecords(prev => [newBid, ...prev]);
      
      if (auction.auctionType === AuctionType.STANDARD) {
        // 标准竞拍，出价后更新当前价格和最小出价
        setCurrentPrice(bidAmount);
        setBidAmount(parseFloat((bidAmount + auction.increment).toFixed(2)));
      } else {
        // 降价竞拍，出价后直接结束竞拍
        toast.success('恭喜您成功竞拍！该商品已归属您所有');
      }
      
      toast.success('出价成功！');
    } catch (error) {
      toast.error('出价失败，请稍后再试');
      console.error('出价失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // 获取竞拍状态样式
  const getStatusStyle = () => {
    switch (auction.status) {
      case 'active':
        return { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200', label: '进行中' };
      case 'completed':
        return { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', label: '已完成' };
      case 'upcoming':
        return { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-200', label: '即将开始' };
      case 'cancelled':
        return { bg: 'bg-red-100 dark:bg-red-900', text: 'text-red-800 dark:text-red-200', label: '已取消' };
      case 'refunded':
        return { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-200', label: '已退款' };
      default:
        return { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-200', label: '未知' };
    }
  };
  
  // 获取竞拍类型样式和标签
  const getAuctionTypeInfo = () => {
    switch (auction.auctionType) {
      case AuctionType.DESCENDING:
        return { 
          bg: 'bg-orange-100 dark:bg-orange-900', 
          text: 'text-orange-800 dark:text-orange-200', 
          label: '降价竞拍' 
        };
      case AuctionType.STANDARD:
      default:
        return { 
          bg: 'bg-blue-100 dark:bg-blue-900', 
          text: 'text-blue-800 dark:text-blue-200', 
          label: '标准竞拍' 
        };
    }
  };
  
  const statusStyle = getStatusStyle();
  const typeInfo = getAuctionTypeInfo();
  
  // 获取竞拍模式的说明文本
  const getAuctionModeDescription = () => {
    switch (auction.auctionType) {
      case AuctionType.DESCENDING:
        return '降价竞拍：价格随时间自动递减，第一个接受当前价格的买家获得商品。点击"立即出价"按钮即可锁定当前价格并获得商品。';
      case AuctionType.STANDARD:
      default:
        return '标准竞拍：按照传统竞拍规则，买家出价，价高者得。';
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mt-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：产品详情 */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* 产品图片 */}
               <div className="md:w-1/2 h-64 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                 {/* 使用与产品匹配的图片 */}
                 <img
                   src={auction.imageUrl || getDefaultImageForProduct(auction.productName)}
                   alt={auction.productName}
                   className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                   onError={(e) => {
                     // 如果图片加载失败，使用根据产品类型的默认图片
                     (e.target as HTMLImageElement).src = getDefaultImageForProduct(auction.productName);
                   }}
                 />
               </div>
            
            {/* 产品基本信息 */}
            <div className="md:w-1/2 space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{auction.productName}</h2>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`${statusStyle.bg} ${statusStyle.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                      {statusStyle.label}
                    </span>
                    <span className={`${typeInfo.bg} ${typeInfo.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                      {typeInfo.label}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{auction.productCategory}</p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">当前价格</p>
                <div className="flex items-center mt-1">
                  <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">{currentPrice}</span>
                  <span className="ml-2 text-gray-900 dark:text-white">元/{auction.unit}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">起拍价</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{auction.startingPrice} 元</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                  {auction.auctionType === AuctionType.DESCENDING && auction.minPrice !== undefined ? (
                    <>
                      <p className="text-xs text-gray-500 dark:text-gray-400">最低价格</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{auction.minPrice} 元</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-gray-500 dark:text-gray-400">加价幅度</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">{auction.increment} 元</p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">竞拍数量</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{auction.quantity} {auction.unit}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">卖家</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{auction.sellerName}</p>
                </div>
              </div>
              
              {/* 降价竞拍特有信息 */}
              {auction.auctionType === AuctionType.DESCENDING && auction.priceDecrementRate !== undefined && (
                <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">降价速率</p>
                  <p className="text-base font-bold text-orange-600 dark:text-orange-400">
                    每分钟降价 {auction.priceDecrementRate} 元
                  </p>
                </div>
              )}
            </div>
          </div>
          
          {/* 竞拍时间信息 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400">开始时间</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                {auction.startTime.toLocaleString('zh-CN')}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400">结束时间</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                {auction.endTime.toLocaleString('zh-CN')}
              </p>
            </div>
          </div>
          
          {/* 存储位置信息 */}
          {location && (
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400">存储位置</p>
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                {location.name} - {location.address}
              </p>
            </div>
          )}
          
          {/* 竞拍模式说明 */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">竞拍模式说明</h3>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <p className="text-blue-700 dark:text-blue-300">{getAuctionModeDescription()}</p>
            </div>
          </div>
          
          {/* 产品描述 */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">产品描述</h3>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300">{auction.description}</p>
              <p className="text-gray-700 dark:text-gray-300 mt-2">
                本产品通过严格质量检测，确保新鲜度和品质。竞拍成功后，请在24小时内完成交易，否则将视为自动放弃。
              </p>
            </div>
          </div>
        </div>
        
        {/* 右侧：出价区域 */}
        <div className="space-y-6">
          {/* 倒计时 */}
          {auction.status === 'active' && (
            <div className="bg-gradient-to-r from-orange-500 to-red-500 dark:from-orange-700 dark:to-red-700 p-5 rounded-xl text-white">
              <h3 className="text-lg font-bold mb-2 flex items-center">
                <i className="fa-solid fa-clock mr-2"></i>
                竞拍剩余时间
              </h3>
              <div className="text-3xl font-bold flex justify-center my-4">
                {timeLeft || '00:00:00'}
              </div>
              <p className="text-sm text-orange-100 text-center">
                请抓紧时间出价，竞拍即将结束
              </p>
            </div>
          )}
          
          {/* 出价表单 */}
          <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-xl">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">出价</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                出价金额 (元)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 dark:text-gray-400">
                  ¥
                </span>
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(parseFloat(e.target.value) || 0)}
                  min={auction.auctionType === AuctionType.DESCENDING ? auction.minPrice : auction.currentPrice + auction.increment}
                  max={auction.auctionType === AuctionType.DESCENDING ? currentPrice : undefined}
  step="0.01"
  className="w-full pl-8 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  disabled={auction.status !== 'active' || isSubmitting}
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {auction.auctionType === AuctionType.DESCENDING ? (
                  `当前价格: ${currentPrice} 元 (点击出价即可锁定)`
                ) : (
                  `最小出价: ${currentPrice + auction.increment} 元`
                )}
              </p>
            </div>
            
             {/* 出价按钮 - 确保用户可以清晰地看到并点击 */}
             <button
              onClick={handlePlaceBid}
              disabled={auction.status !== 'active' || isSubmitting}
              className={cn(
                'w-full py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center',
                'transform hover:scale-[1.02] active:scale-[0.98]',
                auction.status === 'active' && !isSubmitting
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg'
                  : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              )}
            >
              {isSubmitting ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                  提交中...
                </>
              ) : auction.status === 'active' ? (
                <>
                  <i className="fa-solid fa-gavel mr-2"></i>
                  {auction.auctionType === AuctionType.DESCENDING ? '锁定价格' : '立即出价'}
                </>
              ) : (
                '无法出价'
              )}
            </button>
          </div>
          
           {/* 出价记录 */}
          <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-xl">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">出价记录</h3>
            
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {bidRecords.length > 0 ? (
                bidRecords.map((record, index) => (
                  <div
                    key={record.id}
                    className={cn(
                      'bg-white dark:bg-gray-800 p-3 rounded-lg flex justify-between items-center',
                      index === 0 && 'border-2 border-blue-500 dark:border-blue-400'
                    )}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{record.bidderName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(record.bidTime).toLocaleTimeString('zh-CN')}
                      </p>
                    </div>
                    <p className={`text-lg font-bold ${index === 0 ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'}`}>
                      {record.bidAmount} 元
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                  <p>暂无出价记录</p>
                </div>
              )}
            </div>
          </div>
          
          {/* 农户操作区域 - 只在农户查看自己的竞拍时显示 */}
          <div>
            {typeof window !== 'undefined' && localStorage.getItem('currentUser') && 
              JSON.parse(localStorage.getItem('currentUser') || '{}').role === 'farmer' && 
              JSON.parse(localStorage.getItem('currentUser') || '{}').name === auction.sellerName &&
              auction.status === 'active' && (
              <button
                onClick={() => {
                  // 触发父组件的取消申请模态框
                  if (window && window.__farmerDashboardComponent) {
                    window.__farmerDashboardComponent.openCancelAuctionModal(auction);
                  }
                }}
                className="w-full py-3 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center"
              >
                <i className="fa-solid fa-calendar-xmark mr-2"></i>
                申请取消竞拍
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetail;