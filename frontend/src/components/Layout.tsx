import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Leaf, Bell, LayoutGrid, Globe, Briefcase, FileText } from 'lucide-react';

const Layout: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { name: '工作台', path: '/', icon: <LayoutGrid className="w-4 h-4 mr-2" /> },
    { name: '投研动作', path: '/post-action', icon: <FileText className="w-4 h-4 mr-2" /> },
    { name: '历史检索', path: '/history', icon: <Globe className="w-4 h-4 mr-2" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-indigo-900 text-white shadow-md flex items-center justify-between px-6 py-3">
        <div className="flex items-center space-x-8">
          <div className="flex items-center text-xl font-bold italic tracking-wider">
            <Leaf className="w-6 h-6 mr-2 text-green-400" />
            FARM
          </div>
          
          <nav className="flex space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'bg-indigo-800 text-white border-b-2 border-green-400'
                    : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center space-x-6">
            <div className="relative">
                <input 
                    type="text" 
                    placeholder="请输入关键字搜索" 
                    className="bg-indigo-800 text-sm text-white placeholder-indigo-300 rounded-full pl-4 pr-10 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
                />
            </div>
            <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center font-bold text-sm">
                    Z
                </div>
                <span className="text-sm font-medium">丁湛镭 (Demo)</span>
            </div>
            <Bell className="w-5 h-5 text-indigo-300 cursor-pointer hover:text-white" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
