import React, { useState } from 'react';
import { format } from 'date-fns';
import { AlertTriangle, Clock, CheckCircle, Play } from 'lucide-react';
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

    return (
        <div className={clsx(
            "bg-white rounded-lg shadow-md p-6 border-l-4",
            session.hasAnomalies ? "border-red-500" : "border-green-500"
        )}>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold">{session.patient.name}</h3>
                    <p className="text-sm text-gray-600">ID: {session.patient.patientId}</p>
                    <p className="text-sm text-gray-600">Machine: {session.machineId}</p>
                </div>
                <div className="flex items-center gap-2">
                    {getStatusIcon()}
                    <span className="text-sm font-medium">{getStatusText()}</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <p className="text-sm text-gray-500">Scheduled Time</p>
                    <p className="font-medium">{format(new Date(session.scheduledTime), 'hh:mm a')}</p>
                </div>
                <div>
                    <p className="text-sm text-gray-500">Dry Weight</p>
                    <p className="font-medium">{session.patient.dryWeight} kg</p>
                </div>
                <div>
                    <p className="text-sm text-gray-500">Pre Weight</p>
                    <p className="font-medium">{session.preWeight || '--'} kg</p>
                    {weightGain && (
                        <p className={clsx(
                            "text-xs",
                            parseFloat(weightGain) > 5 ? "text-red-600 font-bold" : "text-gray-500"
                        )}>
                            Gain: {weightGain}%
                        </p>
                    )}
                </div>
                <div>
                    <p className="text-sm text-gray-500">Post Weight</p>
                    <p className="font-medium">{session.postWeight || '--'} kg</p>
                </div>
            </div>

            {session.preVitals && (
                <div className="mb-4 p-3 bg-gray-50 rounded">
                    <p className="text-sm font-medium mb-2">Vitals</p>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                            <span className="text-gray-500">BP:</span>{' '}
                            {session.preVitals.systolicBP}/{session.preVitals.diastolicBP}
                        </div>
                        <div>
                            <span className="text-gray-500">HR:</span> {session.preVitals.heartRate}
                        </div>
                        <div>
                            <span className="text-gray-500">SpO2:</span> {session.preVitals.oxygenSaturation || '--'}%
                        </div>
                    </div>
                </div>
            )}

            {session.anomalies && session.anomalies.length > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
                    <div className="flex items-center gap-2 text-red-700 mb-2">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-sm font-semibold">Anomalies Detected</span>
                    </div>
                    <ul className="list-disc list-inside text-sm text-red-600">
                        {session.anomalies.map((anomaly, index) => (
                            <li key={index}>{anomaly}</li>
                        ))}
                    </ul>
                </div>
            )}

            {session.nurseNotes && (
                <div className="mb-4 p-3 bg-blue-50 rounded">
                    <p className="text-sm text-gray-700">
                        <span className="font-medium">Notes:</span> {session.nurseNotes}
                    </p>
                </div>
            )}

            <div className="flex gap-2">
                {session.status === 'not_started' && (
                    <button
                        onClick={handleStartSession}
                        className="btn btn-primary text-sm"
                    >
                        Start Session
                    </button>
                )}
                {session.status === 'in_progress' && (
                    <button
                        onClick={() => setShowVitalsModal(true)}
                        className="btn btn-primary text-sm"
                    >
                        Update Vitals
                    </button>
                )}
                <button
                    onClick={() => setShowNotesModal(true)}
                    className="btn btn-secondary text-sm"
                >
                    Add Notes
                </button>
            </div>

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