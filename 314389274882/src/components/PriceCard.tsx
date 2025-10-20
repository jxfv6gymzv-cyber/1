import React from 'react';
import { AgriculturePriceData } from '@/types/agriculture';
import { cn } from '@/lib/utils';

interface PriceCardProps {
  data: AgriculturePriceData;
  isSelected: boolean;
  onClick: () => void;
}

const PriceCard: React.FC<PriceCardProps> = ({ data, isSelected, onClick }) => {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 transition-all duration-300 cursor-pointer',
        'hover:shadow-xl border-2 border-transparent',
        isSelected && 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-gray-750'
      )}
      onClick={onClick}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{data.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{data.category} | {data.location}</p>
        </div>
        <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium px-2.5 py-0.5 rounded">
          实时
        </span>
      </div>
      
      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
          <p className="text-xs text-gray-500 dark:text-gray-400">最高价</p>
          <p className="text-lg font-bold text-red-600 dark:text-red-400">{data.highestPrice} {data.unit}</p>
        </div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
          <p className="text-xs text-gray-500 dark:text-gray-400">均价</p>
          <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{data.averagePrice} {data.unit}</p>
        </div>
        
        <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
          <p className="text-xs text-gray-500 dark:text-gray-400">最低价</p>
          <p className="text-lg font-bold text-green-600 dark:text-green-400">{data.lowestPrice} {data.unit}</p>
        </div>
      </div>
      
      <div className="mt-4 flex justify-between items-center">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          来源: {data.source}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          更新时间: {new Date(data.timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
};

export default PriceCard;