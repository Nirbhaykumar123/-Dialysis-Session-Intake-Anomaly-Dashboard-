import React, { useState } from 'react';
import { format } from 'date-fns';
import { AlertTriangle, Clock, CheckCircle, Play, Bookmark, Activity, User } from 'lucide-react';
import clsx from 'clsx';
import { ScheduleItem } from '../types';
import { sessionService } from '../services/api';
import toast from 'react-hot-toast';
import { UpdateVitalsModal } from './UpdateVitalsModal';
import { AddNotesModal } from './AddNotesModal';

interface PatientCardProps {
    session: ScheduleItem;
    onUpdate: () => void;
}

export const PatientCard: React.FC<PatientCardProps> = ({ session, onUpdate }) => {
    const [showVitalsModal, setShowVitalsModal] = useState(false);
    const [showNotesModal, setShowNotesModal] = useState(false);

    const getStatusIcon = () => {
        switch (session.status) {
            case 'completed':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'in_progress':
                return <Play className="w-5 h-5 text-yellow-500" />;
            default:
                return <Clock className="w-5 h-5 text-gray-400" />;
        }
    };

    const getStatusText = () => {
        switch (session.status) {
            case 'completed':
                return 'Completed';
            case 'in_progress':
                return 'In Progress';
            default:
                return 'Not Started';
        }
    };

    const handleStartSession = async () => {
        try {
            await sessionService.startSession(session.id);
            toast.success('Session started successfully');
            onUpdate();
        } catch (error) {
            toast.error('Failed to start session');
        }
    };

    const calculateWeightGain = () => {
        if (session.preWeight && session.patient.dryWeight) {
            const gain = ((session.preWeight - session.patient.dryWeight) / session.patient.dryWeight) * 100;
            return gain.toFixed(1);
        }
        return null;
    };

    const weightGain = calculateWeightGain();

    if (!session || !session.patient) {
        return null;
    }

    const safeFormat = (dateStr: string | undefined, formatStr: string) => {
        try {
            if (!dateStr) return 'N/A';
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return 'N/A';
            return format(date, formatStr);
        } catch (e) {
            return 'N/A';
        }
    };

    const Badge = ({ text, className, variant, icon }: { text: any; className?: string; variant?: string; icon?: React.ReactNode }) => (
        <span className={clsx(
            "px-4 py-1.5 rounded-full border text-[11px] font-bold tracking-tight inline-flex items-center gap-1.5 whitespace-nowrap",
            variant === 'completed' ? "border-green-200 bg-green-50 text-green-700" :
            variant === 'in_progress' ? "border-yellow-200 bg-yellow-50 text-yellow-700" :
            variant === 'error' ? "border-red-200 bg-red-50 text-red-700" :
            "border-gray-200 bg-white/50 text-gray-600",
            className
        )}>
            {icon}
            {String(text || '').toUpperCase()}
        </span>
    );

    return (
        <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-100 flex flex-col h-full transition-all hover:shadow-xl hover:-translate-y-1">
            {/* Top Section with Teal/Mint Background */}
            <div className="bg-[#e9f7f5] p-7 rounded-b-[2.5rem] relative flex-grow flex flex-col">
                {/* Header: Date and Bookmark */}
                <div className="flex justify-between items-center mb-6">
                    <span className="bg-white px-4 py-2 rounded-full text-[12px] font-bold shadow-sm text-gray-700">
                        {safeFormat(session.scheduledTime, 'd MMM, yyyy')}
                    </span>
                    <button className="bg-white p-2 rounded-full shadow-sm text-gray-900 hover:bg-gray-50 transition-colors">
                        <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                </div>

                {/* Subtitle/ID */}
                <p className="text-[14px] font-bold text-gray-500 mb-1">ID: {session.patient.patientId || 'N/A'}</p>
                
                {/* Title and Logo Row */}
                <div className="flex justify-between items-start mb-6">
                    <h3 className="text-[22px] font-black text-gray-900 leading-[1.2] max-w-[70%]">
                        {session.patient.name || 'Unknown Patient'}
                    </h3>
                    <div className="bg-white p-2.5 rounded-full shadow-sm">
                        <div className="w-9 h-9 bg-blue-100/50 rounded-full flex items-center justify-center text-blue-600">
                            <User className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Info Pills Section */}
                <div className="flex flex-wrap gap-2 mt-auto">
                    <Badge icon={<Activity className="w-3 h-3" />} text={`Machine ${session.machineId || '?'}`} />
                    <Badge icon={getStatusIcon()} text={getStatusText()} variant={session.status} />
                    <Badge text={`${session.patient.dryWeight || '--'}kg Dry`} />
                    {session.preWeight && (
                        <Badge 
                            text={`${session.preWeight}kg Pre`} 
                            className={clsx(weightGain && parseFloat(weightGain) > 5 ? "border-red-500 bg-red-50 text-red-600" : "")}
                        />
                    )}
                    {weightGain && (
                        <Badge 
                            text={`${weightGain}% Gain`} 
                            variant={parseFloat(weightGain) > 5 ? 'error' : undefined}
                            icon={parseFloat(weightGain) > 5 ? <AlertTriangle className="w-3 h-3" /> : undefined}
                        />
                    )}
                    {session.hasAnomalies && (
                        <Badge 
                            text="Anomalies" 
                            variant="error" 
                            icon={<AlertTriangle className="w-3 h-3" />} 
                        />
                    )}
                </div>
            </div>

            {/* Bottom Section - White Background */}
            <div className="px-7 py-6 flex justify-between items-center bg-white mt-auto">
                <div>
                    <div className="flex flex-col">
                        <span className="text-[18px] font-black text-gray-900 tracking-tight leading-none mb-1">
                            {safeFormat(session.scheduledTime, 'hh:mm a')}
                        </span>
                        <span className="text-[12px] text-gray-400 font-bold uppercase tracking-wider">
                            Scheduled
                        </span>
                    </div>
                </div>
                
                <div className="flex gap-2">
                    {session.status === 'not_started' && (
                        <button
                            onClick={handleStartSession}
                            className="bg-black text-white px-7 py-3 rounded-full text-[13px] font-bold hover:bg-gray-800 transition-all shadow-md active:scale-95"
                        >
                            Start Session
                        </button>
                    )}
                    {session.status === 'in_progress' && (
                        <button
                            onClick={() => setShowVitalsModal(true)}
                            className="bg-black text-white px-7 py-3 rounded-full text-[13px] font-bold hover:bg-gray-800 transition-all shadow-md active:scale-95"
                        >
                            Update Vitals
                        </button>
                    )}
                    <button
                        onClick={() => setShowNotesModal(true)}
                        className={clsx(
                            "px-4 py-3 rounded-full text-[13px] font-bold transition-all active:scale-95",
                            session.status === 'completed' ? "bg-black text-white px-7" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        )}
                    >
                        {session.status === 'completed' ? 'Add Final Notes' : 'Notes'}
                    </button>
                </div>
            </div>

            {/* Modals remain same */}
            {showVitalsModal && (
                <UpdateVitalsModal
                    session={session}
                    onClose={() => setShowVitalsModal(false)}
                    onUpdate={onUpdate}
                />
            )}

            {showNotesModal && (
                <AddNotesModal
                    session={session}
                    onClose={() => setShowNotesModal(false)}
                    onUpdate={onUpdate}
                />
            )}
        </div>
    );
};