import React, { useEffect, useState } from 'react';
import { sessionService } from '../services/api';
import { format } from 'date-fns';
import { 
    Clock, 
    Calendar, 
    AlertCircle, 
    CheckCircle2, 
    Search,
    Filter,
    ArrowUpDown
} from 'lucide-react';

export const HistoryView: React.FC = () => {
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(false);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await sessionService.getAll();
                setSessions(response.data);
            } catch (error) {
                console.error('Failed to fetch history', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const filteredSessions = sessions.filter(session => {
        const matchesSearch = session.patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            session.sessionId.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesAnomalyFilter = showAnomaliesOnly ? session.hasAnomalies : true;
        
        return matchesSearch && matchesAnomalyFilter;
    });

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center h-screen ml-24">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="ml-24 p-8 min-h-screen">
            <div className="glass-card p-10 min-h-[calc(100vh-4rem)]">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-4xl font-black text-gray-900 tracking-tight">Session History</h2>
                        <p className="text-gray-500 mt-2 font-medium">Viewing all past and recorded dialysis sessions</p>
                    </div>
                    
                    <div className="flex gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                placeholder="Search patient or session..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-12 pr-6 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 w-80 font-medium"
                            />
                        </div>
                        <button 
                            onClick={() => setShowAnomaliesOnly(!showAnomaliesOnly)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg ${
                                showAnomaliesOnly 
                                    ? 'bg-red-500 text-white shadow-red-100 ring-4 ring-red-50' 
                                    : 'bg-gray-900 text-white shadow-gray-200 hover:bg-gray-800'
                            }`}
                        >
                            <Filter className={`w-4 h-4 ${showAnomaliesOnly ? 'animate-pulse' : ''}`} />
                            {showAnomaliesOnly ? 'Showing Anomalies' : 'Filter Anomalies'}
                        </button>
                    </div>
                </div>

                <div className="overflow-hidden rounded-3xl border border-gray-100 shadow-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">
                                    <div className="flex items-center gap-2">
                                        Date <ArrowUpDown className="w-3 h-3" />
                                    </div>
                                </th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Patient</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Session ID</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Duration</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">Anomalies</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredSessions.length > 0 ? filteredSessions.map((session) => (
                                <tr key={session.id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-6 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                                                <Calendar className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">
                                                    {format(new Date(session.scheduledTime), 'MMM dd, yyyy')}
                                                </p>
                                                <p className="text-[10px] text-gray-400 font-bold">
                                                    {format(new Date(session.scheduledTime), 'HH:mm')}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden ring-2 ring-white">
                                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session.patient.name}`} alt="patient" />
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-900">{session.patient.name}</p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">ID: {session.patient.patientId}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 font-mono text-xs font-bold text-gray-500">
                                        {session.sessionId}
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Clock className="w-4 h-4 text-gray-400" />
                                            <span className="font-bold">4.0 hrs</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider ${
                                            session.status === 'completed' 
                                                ? 'bg-emerald-50 text-emerald-600' 
                                                : session.status === 'in_progress'
                                                ? 'bg-blue-50 text-blue-600'
                                                : 'bg-amber-50 text-amber-600'
                                        }`}>
                                            {session.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-6 text-right">
                                        {session.hasAnomalies ? (
                                            <div className="flex items-center justify-end gap-2 text-red-500">
                                                <AlertCircle className="w-4 h-4" />
                                                <span className="text-xs font-black">{session.anomalies.length} Found</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-end gap-2 text-emerald-500">
                                                <CheckCircle2 className="w-4 h-4" />
                                                <span className="text-xs font-black">None</span>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                                <Clock className="w-8 h-8 text-gray-300" />
                                            </div>
                                            <p className="text-lg font-bold text-gray-900">No sessions found</p>
                                            <p className="text-gray-400">Try adjusting your search or filters</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
