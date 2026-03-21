import React, { useEffect, useState } from 'react';
import { 
    Search, 
    Bell, 
    Calendar, 
    ChevronDown, 
    MoreVertical,
    AlertCircle,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { patientService, statsService } from '../services/api';
import { ScheduleItem } from '../types';
import { format } from 'date-fns';

interface DashboardHomeProps {
    onViewChange?: (view: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ onViewChange }) => {
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedGender, setSelectedGender] = useState('all');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth().toString());
    const [selectedStatus, setSelectedStatus] = useState('all');

    const fetchData = async () => {
        try {
            setLoading(true);
            const [scheduleRes, statsRes] = await Promise.all([
                patientService.getTodaySchedule(false),
                statsService.getDashboardSummary(selectedGender, selectedYear, selectedStatus, selectedMonth)
            ]);
            setSchedule(scheduleRes.data.sessions);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedGender, selectedYear, selectedStatus, selectedMonth]);

    const recentSessions = schedule.slice(0, 5);
    const anomalies = schedule.filter(s => s.hasAnomalies);

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center h-screen ml-24">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="flex-1 px-8 py-6 ml-24 min-h-screen">
            {/* Top Bar */}
            <div className="flex justify-between items-center mb-8">
                <div className="relative w-96">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                        type="text" 
                        placeholder="Search..." 
                        className="w-full pl-12 pr-4 py-3 bg-white/50 border border-white/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-100 placeholder-gray-400"
                    />
                </div>
                
                <div className="flex items-center gap-6">
                    <button className="p-3 bg-white/50 rounded-xl border border-white/40 text-gray-600 hover:bg-white shadow-sm">
                        <Calendar className="w-5 h-5" />
                    </button>
                    <button className="p-3 bg-white/50 rounded-xl border border-white/40 text-gray-600 hover:bg-white shadow-sm relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-red-400 rounded-full" />
                    </button>
                    
                    <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                        <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">NIRBHAY KUMAR</p>
                            <p className="text-xs text-gray-500">Sector 01</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-2xl overflow-hidden ring-2 ring-white">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Nirbhay" alt="Nurse" />
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    </div>
                </div>
            </div>

            {/* Welcome */}
            <div className="mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-1">Welcome Back, NIRBHAY KUMAR</h1>
                <div className="flex justify-between items-center">
                    <p className="text-gray-500">Always take care of your health to carry out work</p>
                    <p className="text-sm font-medium text-gray-400">{format(new Date(), 'EEE dd, MMMM yyyy')}</p>
                </div>
            </div>

            {/* Top Row Stats */}
            <div className="grid grid-cols-12 gap-6 mb-8">
                {/* Total Patient Card */}
                <div className="col-span-4 glass-card p-6 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-gray-500 uppercase tracking-wider text-xs">Total Patient</h3>
                        <MoreVertical className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex items-center justify-between flex-1">
                        <div>
                            <span className="text-7xl font-black text-gray-900 leading-none">
                                {stats?.totalPatients || 0}
                            </span>
                        </div>
                        <div className="w-32 h-32">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats?.patientDistribution || []}
                                        innerRadius={35}
                                        outerRadius={55}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {(stats?.patientDistribution || []).map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-6">
                        {(stats?.patientDistribution || []).map((d: any) => (
                            <div key={d.name} className="p-3 rounded-2xl bg-gray-50/50 flex flex-col items-center">
                                <span className="text-xs font-bold text-gray-400">{d.name}</span>
                                <span className={`text-sm font-black mt-1`} style={{ color: d.color }}>
                                    {Math.round((d.value / (stats?.totalPatients || 1)) * 100)}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sessions vs Day Chart */}
                <div className="col-span-8 glass-card p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-500 uppercase tracking-wider text-xs">Sessions vs Day</h3>
                        <div className="flex gap-2">
                            <select 
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="bg-gray-50/50 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                                <option value="all">Status: All</option>
                                <option value="not_started">Status: Pending</option>
                                <option value="in_progress">Status: In Progress</option>
                                <option value="completed">Status: Completed</option>
                            </select>
                            <select 
                                value={selectedGender}
                                onChange={(e) => setSelectedGender(e.target.value)}
                                className="bg-gray-50/50 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                                <option value="all">Gender: All</option>
                                <option value="male">Gender: Male</option>
                                <option value="female">Gender: Female</option>
                                <option value="other">Gender: Other</option>
                            </select>
                            <select 
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="bg-gray-50/50 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                                <option value="0">January</option>
                                <option value="1">February</option>
                                <option value="2">March</option>
                                <option value="3">April</option>
                                <option value="4">May</option>
                                <option value="5">June</option>
                                <option value="6">July</option>
                                <option value="7">August</option>
                                <option value="8">September</option>
                                <option value="9">October</option>
                                <option value="10">November</option>
                                <option value="11">December</option>
                            </select>
                            <select 
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="bg-gray-50/50 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                            >
                                <option value="2024">2024</option>
                                <option value="2025">2025</option>
                                <option value="2026">2026</option>
                            </select>
                        </div>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats?.sessionTrends || []}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                                <Tooltip />
                                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Bottom Row Activity */}
            <div className="grid grid-cols-12 gap-6">
                {/* Total Checkup */}
                <div className="col-span-3 glass-card p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-500 uppercase tracking-wider text-xs">Total Checkup</h3>
                        <select className="bg-gray-50/50 border-none text-xs font-bold rounded-lg px-2 py-1">
                            <option>Monthly</option>
                        </select>
                    </div>
                    <div className="relative h-48 mb-6">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats?.checkupStatus || []}
                                    innerRadius={55}
                                    outerRadius={75}
                                    paddingAngle={5}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={450}
                                >
                                    {(stats?.checkupStatus || []).map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-black text-gray-900">
                                {stats?.checkupStatus?.find((s: any) => s.name === 'Finished')?.value || 0}
                            </span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase">Finished</span>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {(stats?.checkupStatus || []).map((d: any) => (
                            <div key={d.name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                                    <span className="text-xs font-bold text-gray-400">{d.name}</span>
                                </div>
                                <span className="text-sm font-black text-gray-900">{d.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="col-span-6 glass-card p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-gray-500 uppercase tracking-wider text-xs">Recent Activity</h3>
                        <button 
                            onClick={() => onViewChange?.('history')}
                            className="text-emerald-500 text-xs font-bold hover:underline"
                        >
                            See All
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                    <th className="pb-4">Date</th>
                                    <th className="pb-4">Patient</th>
                                    <th className="pb-4">Specialist</th>
                                    <th className="pb-4">Act</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {recentSessions.length > 0 ? recentSessions.map((session) => (
                                    <tr key={session.id} className="border-t border-gray-50">
                                        <td className="py-4 text-gray-500 font-medium">{format(new Date(session.scheduledTime), 'dd/MM/yyyy')}</td>
                                        <td className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 overflow-hidden">
                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session.patient.name}`} alt="p" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{session.patient.name}</p>
                                                    <p className="text-[10px] text-gray-400">♂ 25th</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 text-gray-500 font-medium">Nephrology</td>
                                        <td className="py-4">
                                            <span className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                                                session.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                                {session.status.toUpperCase()}
                                            </span>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} className="py-12 text-center text-gray-400">No recent activity</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Urgent Reports / Anomalies */}
                <div className="col-span-3 glass-card p-6 bg-gradient-to-br from-white to-red-50/30">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-red-500 uppercase tracking-wider text-xs">Urgent Report</h3>
                        <button className="text-red-500 text-xs font-bold hover:underline">See All</button>
                    </div>
                    <div className="space-y-4">
                        {anomalies.length > 0 ? anomalies.map((item) => (
                            <div key={item.id} className="p-4 bg-white/80 rounded-2xl border border-red-100 shadow-sm">
                                <div className="flex items-start gap-3 mb-3">
                                    <div className="p-2 bg-red-50 rounded-xl">
                                        <AlertCircle className="w-5 h-5 text-red-500" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs font-bold text-gray-900 leading-tight">
                                            {item.anomalies?.[0]}
                                        </p>
                                        <p className="text-[10px] text-gray-400 mt-1">For {item.patient.name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-gray-400 flex items-center gap-1 font-bold">
                                        <Clock className="w-3 h-3" /> Just now
                                    </span>
                                    <button className="text-[10px] font-black text-gray-900 uppercase">Detail</button>
                                </div>
                            </div>
                        )) : (
                            <div className="py-12 flex flex-col items-center text-center">
                                <CheckCircle2 className="w-12 h-12 text-emerald-300 mb-2" />
                                <p className="text-xs font-bold text-gray-400">No urgent reports</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
