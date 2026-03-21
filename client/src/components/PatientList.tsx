import React, { useState, useEffect } from 'react';
import { PatientCard } from './PatientCard';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import { EmptyState } from './EmptyState';
import { patientService } from '../services/api';
import { ScheduleItem } from '../types';
import { Filter } from 'lucide-react';
import toast from 'react-hot-toast';

import { UpdateVitalsForm } from './UpdateVitalsForm';

export const PatientList: React.FC = () => {
    const [sessions, setSessions] = useState<ScheduleItem[]>([]);
    const [selectedSession, setSelectedSession] = useState<ScheduleItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(false);
    const [date, setDate] = useState<string>('');

    const fetchSchedule = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await patientService.getTodaySchedule(showAnomaliesOnly);
            setSessions(response.data.sessions);
            setDate(formatDate(response.data.date));
            
            // Re-sync selected session if it exists
            if (selectedSession) {
                const updated = response.data.sessions.find((s: ScheduleItem) => s.id === selectedSession.id);
                if (updated) setSelectedSession(updated);
            }
        } catch (err) {
            setError('Failed to fetch today\'s schedule');
            toast.error('Failed to load schedule');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchedule();
    }, [showAnomaliesOnly]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) return <LoadingSpinner />;

    if (error) return <ErrorMessage message={error} onRetry={fetchSchedule} />;

    return (
        <div className="mx-auto p-4 max-w-[1600px]">
            <div className="flex justify-between items-center mb-10 max-w-4xl mx-auto">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">Today's Schedule</h1>
                    <p className="text-gray-500 font-bold mt-1 uppercase tracking-wider text-xs">{date}</p>
                </div>
                <button
                    onClick={() => setShowAnomaliesOnly(!showAnomaliesOnly)}
                    className={`
            px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-sm
            ${showAnomaliesOnly ? 'bg-black text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}
          `}
                >
                    <Filter className="w-4 h-4" />
                    {showAnomaliesOnly ? 'Show All' : 'Show Anomalies Only'}
                </button>
            </div>

            <div className="flex gap-8 items-start">
                <div className={`flex-1 transition-all duration-500 ${selectedSession ? 'max-w-4xl mx-0' : 'max-w-4xl mx-auto'}`}>
                    {sessions.length === 0 ? (
                        <EmptyState
                            message={showAnomaliesOnly
                                ? 'No anomalies detected in today\'s sessions'
                                : 'No sessions scheduled for today'
                            }
                        />
                    ) : (
                        <div className="space-y-6">
                            {sessions.map((session) => (
                                <PatientCard
                                    key={session.id}
                                    session={session}
                                    onUpdate={fetchSchedule}
                                    onUpdateVitals={setSelectedSession}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Side Panel for Vitals Update */}
                {selectedSession && (
                    <div className="w-[400px] sticky top-8 animate-in slide-in-from-right duration-500">
                        <div className="shadow-2xl shadow-blue-900/10">
                            <UpdateVitalsForm 
                                session={selectedSession}
                                onClose={() => setSelectedSession(null)}
                                onUpdate={fetchSchedule}
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-8 text-sm font-bold text-gray-400 max-w-4xl mx-auto">
                TOTAL SESSIONS: {sessions.length}
            </div>
        </div>
    );
};