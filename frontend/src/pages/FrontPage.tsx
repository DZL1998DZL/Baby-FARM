import React, { useEffect, useState } from 'react';
import { format, addDays, startOfWeek, addWeeks, subWeeks } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { getMyStocks, getAllUsers, getWorkPlans, createWorkPlan } from '../services/api';
import { UserStock, User, WorkPlan } from '../types';

const FrontPage: React.FC = () => {
    const [stocks, setStocks] = useState<UserStock[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [plans, setPlans] = useState<WorkPlan[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    
    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCell, setSelectedCell] = useState<{userId: number, date: string} | null>(null);
    const [newPlanTitle, setNewPlanTitle] = useState('');

    useEffect(() => {
        fetchData();
    }, [currentDate]);

    const fetchData = async () => {
        try {
            const [stocksRes, usersRes] = await Promise.all([
                getMyStocks(),
                getAllUsers()
            ]);
            setStocks(stocksRes.data);
            setUsers(usersRes.data);
            
            const start = format(startOfWeek(currentDate, { weekStartsOn: 1 }), 'yyyy-MM-dd');
            const end = format(addDays(startOfWeek(currentDate, { weekStartsOn: 1 }), 6), 'yyyy-MM-dd');
            
            const plansRes = await getWorkPlans(start, end);
            setPlans(plansRes.data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handlePrevWeek = () => setCurrentDate(subWeeks(currentDate, 1));
    const handleNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));

    const startDate = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
    const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

    const handleCellClick = (userId: number, date: string) => {
        setSelectedCell({ userId, date });
        setIsModalOpen(true);
    };

    const handleSavePlan = async () => {
        if (!selectedCell || !newPlanTitle) return;
        try {
            await createWorkPlan({
                user_id: selectedCell.userId,
                target_date: selectedCell.date,
                title: newPlanTitle
            });
            setIsModalOpen(false);
            setNewPlanTitle('');
            fetchData(); // Refresh
        } catch (error) {
            console.error("Failed to save plan", error);
        }
    };

    return (
        <div className="flex h-full">
            {/* Left Panel: Stock Coverage */}
            <div className="w-1/3 border-r bg-white flex flex-col">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-lg font-bold">股票覆盖</h2>
                    <span className="text-xs text-gray-500">共 {stocks.length} 只</span>
                </div>
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600 sticky top-0">
                            <tr>
                                <th className="px-4 py-2 font-medium">股票</th>
                                <th className="px-4 py-2 font-medium">代码</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stocks.map(stock => (
                                <tr key={stock.id} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-indigo-900">{stock.name}</td>
                                    <td className="px-4 py-3 text-gray-500">{stock.ticker}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Right Panel: Work Plan Matrix */}
            <div className="w-2/3 bg-white flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <div className="flex items-center space-x-4">
                        <button onClick={handlePrevWeek} className="p-1 hover:bg-gray-200 rounded"><ChevronLeft className="w-5 h-5" /></button>
                        <h2 className="text-lg font-bold">工作计划</h2>
                        <button onClick={handleNextWeek} className="p-1 hover:bg-gray-200 rounded"><ChevronRight className="w-5 h-5" /></button>
                        <span className="text-sm text-gray-500 ml-4">
                            {format(weekDays[0], 'MM-dd')} ~ {format(weekDays[6], 'MM-dd')}
                        </span>
                    </div>
                </div>
                
                <div className="flex-1 overflow-auto p-4">
                    <table className="w-full border-collapse border border-gray-200 text-sm">
                        <thead>
                            <tr>
                                <th className="border border-gray-200 p-2 bg-gray-50 w-24">人员</th>
                                {weekDays.map(day => (
                                    <th key={day.toISOString()} className="border border-gray-200 p-2 bg-gray-50 font-medium">
                                        {format(day, 'yyyy-MM-dd')}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td className="border border-gray-200 p-2 text-center font-medium bg-gray-50">
                                        {user.username === 'zhanlei' ? '丁湛镭' : user.username}
                                    </td>
                                    {weekDays.map(day => {
                                        const dateStr = format(day, 'yyyy-MM-dd');
                                        const dayPlans = plans.filter(p => p.user_id === user.id && p.target_date === dateStr);
                                        return (
                                            <td 
                                                key={dateStr} 
                                                className="border border-gray-200 p-1 align-top h-24 hover:bg-blue-50 cursor-pointer relative group"
                                                onClick={() => handleCellClick(user.id, dateStr)}
                                            >
                                                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100">
                                                    <Plus className="w-4 h-4 text-indigo-500" />
                                                </div>
                                                <div className="flex flex-col gap-1 mt-4">
                                                    {dayPlans.map(plan => (
                                                        <div key={plan.id} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded border border-green-200 truncate">
                                                            {plan.title}
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Simple Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-96">
                        <h3 className="text-lg font-bold mb-4">添加工作计划</h3>
                        <p className="text-sm text-gray-500 mb-4">日期: {selectedCell?.date}</p>
                        <input 
                            type="text" 
                            className="w-full border rounded p-2 mb-4"
                            placeholder="如：华友钴业一对一"
                            value={newPlanTitle}
                            onChange={e => setNewPlanTitle(e.target.value)}
                            autoFocus
                        />
                        <div className="flex justify-end space-x-2">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50">取消</button>
                            <button onClick={handleSavePlan} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">保存</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FrontPage;
