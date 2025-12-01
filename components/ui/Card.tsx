import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, subtitle, children, className = '', action }) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            {title && <h3 className="text-lg font-semibold text-slate-800">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  delta?: number;
  color?: 'green' | 'yellow' | 'red' | 'blue';
  icon?: React.ReactNode;
}> = ({ label, value, delta, color = 'blue', icon }) => {
  
  const getColorClasses = (c: string) => {
    switch(c) {
      case 'green': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'yellow': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'red': return 'text-rose-600 bg-rose-50 border-rose-100';
      default: return 'text-slate-700 bg-slate-50 border-slate-100';
    }
  };

  const getDeltaColor = (d: number) => {
    if (d > 0) return 'text-emerald-600';
    if (d < 0) return 'text-rose-600';
    return 'text-slate-500';
  };

  return (
    <div className={`p-4 rounded-lg border ${getColorClasses(color)}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium opacity-80 mb-1">{label}</p>
          <h4 className="text-2xl font-bold">{value}</h4>
        </div>
        {icon && <div className="opacity-80">{icon}</div>}
      </div>
      {delta !== undefined && (
        <div className={`text-xs font-medium mt-3 flex items-center ${getDeltaColor(delta)}`}>
          {delta > 0 ? '▲' : delta < 0 ? '▼' : '•'} 
          <span className="ml-1">{Math.abs(delta)}% dari tahun lalu</span>
        </div>
      )}
    </div>
  );
};