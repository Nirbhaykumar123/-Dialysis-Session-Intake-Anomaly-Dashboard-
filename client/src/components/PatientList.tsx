import React, { useState, useEffect } from 'react';
import { PatientCard } from './PatientCard';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import { EmptyState } from './EmptyState';
import { patientService } from '../services/api';
import { ScheduleItem } from '../types';
import { Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export const PatientList: React.FC = () => {
    const [sessions, setSessions] = useState<ScheduleItem[]>([]);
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
        <div className="max-w-4xl mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Today's Schedule</h1>
                    <p className="text-gray-600">{date}</p>
                </div>
                <button
                    onClick={() => setShowAnomaliesOnly(!showAnomaliesOnly)}
                    className={`
            btn flex items-center gap-2
            ${showAnomaliesOnly ? 'btn-primary' : 'btn-secondary'}
          `}
                >
                    <Filter className="w-4 h-4" />
                    {showAnomaliesOnly ? 'Show All' : 'Show Anomalies Only'}
                </button>
            </div>

            {sessions.length === 0 ? (
                <EmptyState
                    message={showAnomaliesOnly
                        ? 'No anomalies detected in today\'s sessions'
                        : 'No sessions scheduled for today'
                    }
                />
            ) : (
                <div className="space-y-4">
                    {sessions.map((session) => (
                        <PatientCard
                            key={session.id}
                            session={session}
                            onUpdate={fetchSchedule}
                        />
                    ))}
                </div>
            )}

            <div className="mt-4 text-sm text-gray-500">
                Total sessions: {sessions.length}
            </div>
        </div>
    );
};