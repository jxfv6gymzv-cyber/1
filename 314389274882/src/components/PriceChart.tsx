import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { HistoricalPriceData } from '@/types/agriculture';
import { cn } from '@/lib/utils';

interface PriceChartProps {
  data: HistoricalPriceData[];
  productName: string;
  unit: string;
}

const PriceChart: React.FC<PriceChartProps> = ({ data, productName, unit }) => {
  // 找出最高价和最低价
  const prices = data.map(item => item.price);
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);
  const avgPrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
  
  // 格式化图表数据
  const chartData = data.map(item => ({
    ...item,
    date: new Date(item.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className={cn('bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mt-6')}>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{productName} 价格趋势</h3>
        <div className="flex gap-4">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">最高</p>
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">{maxPrice.toFixed(2)} {unit}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">平均</p>
            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">{avgPrice.toFixed(2)} {unit}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">最低</p>
            <p className="text-sm font-semibold text-green-600 dark:text-green-400">{minPrice.toFixed(2)} {unit}</p>
          </div>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 12 }}
              domain={[minPrice - 0.5, maxPrice + 0.5]}
            />
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#f3f4f6"
              vertical={false}
            />
            <Tooltip
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                borderRadius: '0.5rem', 
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                border: 'none',
                padding: '0.5rem'
              }}
              formatter={(value) => [`${value} ${unit}`, '价格']}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#3b82f6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PriceChart;