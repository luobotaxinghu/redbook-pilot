import React from 'react';
import { QuickAction } from '../types';

interface QuickActionCardProps {
  action: QuickAction;
  onClick: (prompt: string) => void;
}

const QuickActionCard: React.FC<QuickActionCardProps> = ({ action, onClick }) => {
  return (
    <button
      onClick={() => onClick(action.prompt)}
      className="flex flex-col items-start p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md hover:border-xhs-red/30 transition-all duration-200 group text-left w-full h-full"
    >
      <div className="w-10 h-10 rounded-full bg-red-50 text-xhs-red flex items-center justify-center mb-3 group-hover:bg-xhs-red group-hover:text-white transition-colors">
        {action.icon}
      </div>
      <h3 className="font-bold text-gray-800 text-sm mb-1">{action.label}</h3>
      <p className="text-xs text-gray-500 line-clamp-2">{action.description}</p>
    </button>
  );
};

export default QuickActionCard;