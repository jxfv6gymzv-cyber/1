import React, { useState, useEffect } from 'react';
import { AuctionItem, AuctionType } from '@/types/agriculture';
import { generateAuctionItems, productInfoMap } from '@/mocks/agricultureData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface AuctionListProps {
  onSelectAuction: (auction: AuctionItem) => void;
  selectedAuctionId: string | null;
  farmerOnly?: boolean;
  currentFarmerId?: string;
  currentFarmerName?: string;
  // 新增属性，用于接收从父组件传入的自定义竞拍数据
  customAuctions?: AuctionItem[];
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

const AuctionList: React.FC<AuctionListProps> = ({ 
  onSelectAuction, 
  selectedAuctionId,
  farmerOnly = false,
  currentFarmerId,
  currentFarmerName,
  customAuctions
}) => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [timeLeft, setTimeLeft] = useState<Record<string, string>>({});
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({});
  
  // 初始化竞拍数据
  useEffect(() => {
    // 优先使用自定义竞拍数据，如果没有则生成模拟数据
    let data: AuctionItem[];
    if (customAuctions && customAuctions.length > 0) {
      data = customAuctions;
    } else {
      data = generateAuctionItems();
    }
    
    // 如果是农户视图，只显示当前农户的竞拍项目
    const filteredData = farmerOnly && (currentFarmerId || currentFarmerName) 
      ? data.filter(a => a.sellerId === currentFarmerId || a.sellerName === currentFarmerName)
      : data;
    
    setAuctions(filteredData);
    
    // 如果有选中的竞拍且不在列表中，则清除选中状态
    if (selectedAuctionId && !filteredData.find(a => a.id === selectedAuctionId)) {
      filteredData.length > 0 && onSelectAuction(filteredData[0]);
    } else if (!selectedAuctionId && filteredData.length > 0) {
      onSelectAuction(filteredData[0]);
    }
  }, [farmerOnly, currentFarmerId, currentFarmerName, customAuctions]);
  
  // 更新倒计时和降价竞拍的当前价格
  useEffect(() => {
    const updateCountdownsAndPrices = () => {
      const now = new Date();
      const newTimeLeft: Record<string, string> = {};
      const newCurrentPrices: Record<string, number> = {};
      
      // 如果是农户视图，确保只处理当前农户的竞拍项目
      auctions.forEach(auction => {
        if (auction.status === 'active') {
          // 更新倒计时
          const diff = auction.endTime.getTime() - now.getTime();
          
          if (diff > 0) {
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            
            newTimeLeft[auction.id] = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
          }
          
          // 更新降价竞拍的当前价格
          if (auction.auctionType === AuctionType.DESCENDING && auction.minPrice !== undefined && auction.priceDecrementRate !== undefined) {
            const elapsedMinutes = (now.getTime() - auction.startTime.getTime()) / (1000 * 60);
            const priceDrop = Math.min(elapsedMinutes * auction.priceDecrementRate, auction.startingPrice - auction.minPrice);
            newCurrentPrices[auction.id] = parseFloat((auction.startingPrice - priceDrop).toFixed(2));
          }
        }
      });
      
      setTimeLeft(newTimeLeft);
      setCurrentPrices(newCurrentPrices);
    };
    
    // 初始更新
    updateCountdownsAndPrices();
    
    // 每秒更新一次
    const interval = setInterval(updateCountdownsAndPrices, 1000);
    
    return () => clearInterval(interval);
  }, [auctions]);
  
  // 过滤后的竞拍列表
  const filteredAuctions = selectedStatus === 'all' && selectedType === 'all'
    ? auctions
    : auctions.filter(auction => {
        const statusMatch = selectedStatus === 'all' || auction.status === selectedStatus;
        const typeMatch = selectedType === 'all' || auction.auctionType === selectedType;
        return statusMatch && typeMatch;
      });
  
  // 获取竞拍状态样式
  const getStatusStyle = (status: string) => {
    switch (status) {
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
  const getAuctionTypeInfo = (type: AuctionType) => {
    switch (type) {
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
  
  return (
    <div className="space-y-6">
      {/* 筛选区域 */}
      <div className="space-y-4">
        {/* 状态筛选 */}
        <div className="flex flex-wrap gap-2">
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedStatus === 'all'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedStatus('all')}
          >
            全部状态
          </button>
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedStatus === 'active'
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedStatus('active')}
          >
            进行中
          </button>
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedStatus === 'upcoming'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedStatus('upcoming')}
          >
            即将开始
          </button>
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedStatus === 'completed'
                ? 'bg-gray-600 text-white hover:bg-gray-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedStatus('completed')}
          >
            已完成
          </button>
        </div>
        
        {/* 竞拍类型筛选 */}
        <div className="flex flex-wrap gap-2">
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedType === 'all'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedType('all')}
          >
            全部类型
          </button>
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedType === AuctionType.STANDARD
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedType(AuctionType.STANDARD)}
          >
            标准竞拍
          </button>
          <button
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-all',
              selectedType === AuctionType.DESCENDING
                ? 'bg-orange-600 text-white hover:bg-orange-700'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
            onClick={() => setSelectedType(AuctionType.DESCENDING)}
          >
            降价竞拍
          </button>
        </div>
      </div>
      
      {/* 竞拍项目列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAuctions.map(auction => {
          const statusStyle = getStatusStyle(auction.status);
          const typeInfo = getAuctionTypeInfo(auction.auctionType);
          const isSelected = selectedAuctionId === auction.id;
          
          // 获取当前价格（降价竞拍会实时更新）
          const displayPrice = auction.auctionType === AuctionType.DESCENDING && currentPrices[auction.id] 
            ? currentPrices[auction.id] 
            : auction.currentPrice;
          
          return (
            <div
              key={auction.id}
              className={cn(
                'bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-all duration-300 cursor-pointer',
                'hover:shadow-xl border-2 border-transparent',
                'hover:translate-y-[-2px]',
                isSelected && 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-gray-750'
              )}
              onClick={() => onSelectAuction(auction)}
            >
                {/* 产品图片 - 使用与产品匹配的图片 */}
                <div className="h-48 overflow-hidden bg-gray-100 dark:bg-gray-700">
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
              
              {/* 竞拍信息 */}
              <div className="p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{auction.productName}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{auction.productCategory}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`${statusStyle.bg} ${statusStyle.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                      {statusStyle.label}
                    </span>
                    <span className={`${typeInfo.bg} ${typeInfo.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                      {typeInfo.label}
                    </span>
                  </div>
                </div>
                
                {/* 价格信息 */}
                <div className="mt-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">当前价格</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{displayPrice} 元/{auction.unit}</p>
                </div>
                
                {/* 竞拍详情 */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">起拍价</p>
                    <p className="text-base font-bold text-gray-900 dark:text-white">{auction.startingPrice} 元</p>
                  </div>
                  
                  <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    {auction.auctionType === AuctionType.DESCENDING && auction.minPrice !== undefined ? (
                      <>
                        <p className="text-xs text-gray-500 dark:text-gray-400">最低价格</p><p className="text-base font-bold text-gray-900 dark:text-white">{auction.minPrice} 元</p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs text-gray-500 dark:text-gray-400">加价幅度</p>
                        <p className="text-base font-bold text-gray-900 dark:text-white">{auction.increment} 元</p>
                      </>
                    )}
                  </div>
                </div>
                
                {/* 降价竞拍特有信息 */}
                {auction.auctionType === AuctionType.DESCENDING && auction.priceDecrementRate !== undefined && (
                  <div className="mt-2 bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">降价速率</p>
                    <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                      每分钟降价 {auction.priceDecrementRate} 元
                    </p>
                  </div>
                )}
                
                {/* 倒计时 */}
                {auction.status === 'active' && (
                  <div className="mt-4 bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                    <p className="text-xs text-gray-500 dark:text-gray-400">剩余时间</p>
                    <p className="text-base font-bold text-orange-600 dark:text-orange-400">
                      <i className="fa-solid fa-clock mr-1"></i>
                      {timeLeft[auction.id] || '00:00:00'}
                    </p>
                  </div>
                )}
                
                {/* 卖家信息 */}
                <div className="mt-4 flex justify-between items-center">
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    卖家: {auction.sellerName}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    数量: {auction.quantity} {auction.unit}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        
        {/* 空状态 */}
        {filteredAuctions.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
              <i className="fa-solid fa-gavel text-4xl text-gray-400"></i>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">暂无竞拍项目</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md">
              当前没有符合条件的竞拍项目，请稍后再试或选择其他筛选条件。
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionList;