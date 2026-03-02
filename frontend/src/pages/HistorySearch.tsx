import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { format, subMonths } from 'date-fns';
import { getMarketHistory, getActions } from '../services/api';
import { InvestmentAction, MarketData } from '../types';
import { Search } from 'lucide-react';

const HistorySearch: React.FC = () => {
    const [ticker, setTicker] = useState('688337.SH'); // 默认展示普源精电
    const [actions, setActions] = useState<InvestmentAction[]>([]);
    const [marketData, setMarketData] = useState<MarketData[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = async () => {
        if (!ticker) return;
        setLoading(true);
        try {
            const endDate = format(new Date(), 'yyyy-MM-dd');
            const startDate = format(subMonths(new Date(), 6), 'yyyy-MM-dd'); // 默认查半年
            
            const [marketRes, actionsRes] = await Promise.all([
                getMarketHistory(ticker, startDate, endDate),
                getActions(undefined, ticker)
            ]);
            
            setMarketData(marketRes.data.data);
            setActions(actionsRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getOption = () => {
        const dates = marketData.map(item => item.date);
        const prices = marketData.map(item => item.close);
        
        return {
            title: { text: `${ticker} 行情走势 (近半年)`, left: 'center' },
            tooltip: { trigger: 'axis' },
            grid: { left: '10%', right: '10%', bottom: '15%' },
            xAxis: { type: 'category', data: dates, boundaryGap: false },
            yAxis: { type: 'value', scale: true },
            series: [
                {
                    name: '收盘价',
                    type: 'line',
                    data: prices,
                    itemStyle: { color: '#4f46e5' },
                    areaStyle: {
                        color: {
                            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                            colorStops: [{ offset: 0, color: 'rgba(79, 70, 229, 0.3)' }, { offset: 1, color: 'rgba(79, 70, 229, 0)' }]
                        }
                    }
                }
            ]
        };
    };

    return (
        <div className="h-full flex flex-col">
            <div className="bg-white p-4 border-b flex items-center space-x-4 shadow-sm">
                <span className="font-bold text-gray-700">公司历史投研检索</span>
                <div className="flex border rounded-md overflow-hidden bg-gray-50">
                    <input 
                        type="text" 
                        value={ticker} 
                        onChange={e=>setTicker(e.target.value)} 
                        className="px-3 py-1.5 outline-none w-48 bg-transparent"
                        placeholder="输入股票代码 (如 688337.SH)"
                    />
                    <button onClick={handleSearch} className="px-3 py-1.5 bg-indigo-100 text-indigo-700 hover:bg-indigo-200">
                        <Search className="w-5 h-5" />
                    </button>
                </div>
                {loading && <span className="text-sm text-indigo-500 animate-pulse">加载行情与动作数据中...</span>}
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left: ECharts */}
                <div className="w-7/12 p-4 border-r bg-gray-50">
                    <div className="bg-white rounded-lg shadow-sm h-full p-4">
                        {marketData.length > 0 ? (
                            <ReactECharts option={getOption()} style={{ height: '100%', width: '100%' }} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">
                                请输入代码并搜索以加载 K 线图
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Actions Feed */}
                <div className="w-5/12 bg-white flex flex-col">
                    <div className="p-3 border-b bg-gray-50 font-medium text-gray-700">相关投研动作</div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-100">
                        {actions.map(action => (
                            <div key={action.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="text-lg font-bold text-gray-900">{action.title}</h3>
                                    <span className="text-xs text-gray-400">{new Date(action.created_at).toLocaleString()}</span>
                                </div>
                                <div className="flex space-x-2 mb-4">
                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded">{action.action_type}</span>
                                    <span className="px-2 py-0.5 bg-gray-100 text-gray-800 text-xs rounded">{action.user.username}</span>
                                </div>
                                
                                <div className="mb-4">
                                    <h4 className="text-sm font-bold text-gray-700 mb-1">一句话结论/总结</h4>
                                    <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded">{action.conclusion}</p>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-gray-700 mb-1">获得的事实与逻辑</h4>
                                    <div 
                                        className="text-sm text-gray-600 prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{ __html: action.facts_and_logic }}
                                    />
                                </div>
                            </div>
                        ))}
                        
                        {actions.length === 0 && !loading && (
                            <div className="text-center text-gray-400 mt-10">暂无该公司的投研动作历史</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HistorySearch;
