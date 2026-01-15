
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 flex items-center justify-center text-white font-bold rounded">
              L
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 uppercase">Lithos</span>
          </div>
          <nav className="hidden md:flex space-x-8">
            <span className="text-sm font-medium text-slate-500 uppercase tracking-widest">Writing Evaluation Engine v1.0</span>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
