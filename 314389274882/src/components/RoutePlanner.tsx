import React, { useState, useEffect } from 'react';
import { Location, TransportationRoute } from '@/types/agriculture';
import { locations, generateRoutes } from '@/mocks/agricultureData';
import { cn } from '@/lib/utils';

interface RoutePlannerProps {}

const RoutePlanner: React.FC<RoutePlannerProps> = () => {
  const [startLocationId, setStartLocationId] = useState<string>(locations[0]?.id || '');
  const [endLocationId, setEndLocationId] = useState<string>(locations[1]?.id || '');
  const [routes, setRoutes] = useState<TransportationRoute[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);

  // 生成路线
  useEffect(() => {
    if (startLocationId && endLocationId && startLocationId !== endLocationId) {
      const generatedRoutes = generateRoutes(startLocationId, endLocationId);
      setRoutes(generatedRoutes);
      setSelectedRoute(generatedRoutes.length > 0 ? generatedRoutes[0].id : null);
    } else {
      setRoutes([]);
      setSelectedRoute(null);
    }
  }, [startLocationId, endLocationId]);

  // 获取交通状况对应的颜色和文本
  const getTrafficConditionInfo = (condition: TransportationRoute['trafficCondition']) => {
    switch (condition) {
      case 'excellent':
        return { color: 'text-green-600 dark:text-green-400', text: '畅通' };
      case 'good':
        return { color: 'text-blue-600 dark:text-blue-400', text: '良好' };
      case 'fair':
        return { color: 'text-yellow-600 dark:text-yellow-400', text: '一般' };
      case 'poor':
        return { color: 'text-orange-600 dark:text-orange-400', text: '拥堵' };
      case 'bad':
        return { color: 'text-red-600 dark:text-red-400', text: '严重拥堵' };
      default:
        return { color: 'text-gray-600 dark:text-gray-400', text: '未知' };
    }
  };

  // 渲染模拟地图
  const renderMap = () => {
    if (!selectedRoute) return null;
    
    const route = routes.find(r => r.id === selectedRoute);
    if (!route) return null;
    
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
          top: '15%', 
          left: '20%',
          transform: 'translate(-50%, -50%)'
        }}>
          <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">起</div>
        </div>
        
        <div className="absolute" style={{ 
          top: '80%', 
          left: '80%',
          transform: 'translate(-50%, -50%)'
        }}>
          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white font-bold">终</div>
        </div>
        
        {/* 路线 */}
        <svg className="absolute inset-0 w-full h-full">
          <path
            d="M 60,20 C 100,40 180,30 220,80 C 240,120 260,160 280,200"
            fill="none"
            stroke={route.recommended ? "#3b82f6" : "#9ca3af"}
            strokeWidth={route.recommended ? 3 : 2}
            strokeDasharray="5,5"
          />
        </svg>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mt-6">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">北斗卫星定位运输路线规划</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 选择起点和终点 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              起点
            </label>
            <select
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              value={startLocationId}
              onChange={(e) => setStartLocationId(e.target.value)}
            >
              {locations.map(location => (
                <option key={location.id} value={location.id}>
                   {location.name} ({location.type === 'farm' ? '农场' : location.type === 'market' ? '市场' : location.type === 'storage' ? '仓储' : location.type === 'processing' ? '加工厂' : '住宅区'})
                 </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              终点
            </label>
            <select
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              value={endLocationId}
              onChange={(e) => setEndLocationId(e.target.value)}
            >
              {locations.map(location => (
                <option key={location.id} value={location.id}>
                   {location.name} ({location.type === 'farm' ? '农场' : location.type === 'market' ? '市场' : location.type === 'storage' ? '仓储' : location.type === 'processing' ? '加工厂' : '住宅区'})
                 </option>
              ))}
            </select>
          </div>
          
          {/* 路线地图 */}
          {renderMap()}
        </div>
        
        {/* 路线列表 */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">推荐路线</h4>
          
          {routes.length > 0 ? (
            <div className="space-y-3">
              {routes.map(route => {
                const trafficInfo = getTrafficConditionInfo(route.trafficCondition);
                
                return (
                  <div
                    key={route.id}
                    className={cn(
                      'border rounded-lg p-4 transition-all',
                      selectedRoute === route.id 
                        ? 'border-blue-500 bg-blue-50 dark:bg-gray-750' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700'
                    )}
                    onClick={() => setSelectedRoute(route.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center">
                        <span className="mr-2">
                          {route.recommended && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                              <i className="fa-solid fa-star mr-1"></i>推荐
                            </span>
                          )}
                        </span>
                        <span className="font-medium">{route.startLocation.name} → {route.endLocation.name}</span>
                      </div>
                      <span className={trafficInfo.color}>{trafficInfo.text}</span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 text-sm mt-2">
                      <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <p className="text-gray-500 dark:text-gray-400">距离</p>
                        <p className="font-semibold">{route.distance} 公里</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <p className="text-gray-500 dark:text-gray-400">预计时间</p>
                        <p className="font-semibold">{route.estimatedTime} 分钟</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700 p-2 rounded">
                        <p className="text-gray-500 dark:text-gray-400">费用估计</p>
                        <p className="font-semibold">¥{route.costEstimation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <i className="fa-solid fa-map-location-dot text-4xl mb-3"></i>
              <p>请选择不同的起点和终点</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoutePlanner;