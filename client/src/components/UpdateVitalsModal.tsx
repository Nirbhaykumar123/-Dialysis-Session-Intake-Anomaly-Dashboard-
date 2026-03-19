import { useState } from 'react';
import { X } from 'lucide-react';
import { sessionService } from '../services/api';
import { ScheduleItem } from '../types';
import toast from 'react-hot-toast';

type SessionStatus = 'not_started' | 'in_progress' | 'completed';

interface Vitals {
    systolicBP: number;
    diastolicBP: number;
    heartRate: number;
    temperature: number;
    oxygenSaturation: number;
}

interface UpdateVitalsModalProps {
    session: ScheduleItem;
    onClose: () => void;
    onUpdate: () => void;
}

export const UpdateVitalsModal = ({ session, onClose, onUpdate }: UpdateVitalsModalProps) => {
    const [loading, setLoading] = useState(false);
    const [vitals, setVitals] = useState<Vitals>({
        systolicBP: session.preVitals?.systolicBP || 120,
        diastolicBP: session.preVitals?.diastolicBP || 80,
        heartRate: session.preVitals?.heartRate || 72,
        temperature: session.preVitals?.temperature || 36.6,
        oxygenSaturation: session.preVitals?.oxygenSaturation || 98
    });

    const [postWeight, setPostWeight] = useState(session.postWeight || 0);
    const [status, setStatus] = useState<SessionStatus>(session.status as SessionStatus);

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();
        setLoading(true);

        try {
            await sessionService.update(session.id, {
                postVitals: vitals,
                postWeight: postWeight > 0 ? postWeight : undefined,
                status: status
            });

            toast.success('Vitals updated successfully');
            onUpdate();
            onClose();
        } catch (error) {
            toast.error('Failed to update vitals');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: { target: { name: string; value: string } }) => {
        const { name, value } = e.target;
        setVitals((prev) => ({
            ...prev,
            [name]: parseFloat(value)
        }));
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Update Vitals - {session.patient.name}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Systolic BP</label>
                            <input type="number" name="systolicBP" value={vitals.systolicBP} onChange={handleChange} required className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Diastolic BP</label>
                            <input type="number" name="diastolicBP" value={vitals.diastolicBP} onChange={handleChange} required className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Heart Rate</label>
                            <input type="number" name="heartRate" value={vitals.heartRate} onChange={handleChange} required className="input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">SpO2 (%)</label>
                            <input type="number" name="oxygenSaturation" value={vitals.oxygenSaturation} onChange={handleChange} required className="input" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Post-Dialysis Weight (kg)</label>
                        <input type="number" step="0.1" value={postWeight} onChange={(e) => setPostWeight(parseFloat(e.target.value))} className="input" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Session Status</label>
                        <select 
                            value={status} 
                            onChange={(e) => setStatus(e.target.value as SessionStatus)}
                            className="input"
                        >
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    <div className="flex gap-2 pt-4">
                        <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                            {loading ? 'Updating...' : 'Save Changes'}
                        </button>
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
