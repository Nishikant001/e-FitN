import React from 'react'

function SidebarItem({ icon, text, isExpanded, isActive, onClick, badge }) {
    return (
      <button
        onClick={onClick}
        className={`flex items-center w-full p-3 mb-1 rounded-md transition-colors ${
          isActive 
            ? 'bg-blue-600 text-white' 
            : 'text-gray-300 hover:bg-gray-700'
        }`}
      >
        <div className="flex items-center justify-center">
          {icon}
        </div>
        
        {isExpanded && (
          <div className="flex justify-between items-center w-full ml-3">
            <span>{text}</span>
            {badge && (
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                {badge}
              </span>
            )}
          </div>
        )}
      </button>
    );
  }
  

export default SidebarItem
