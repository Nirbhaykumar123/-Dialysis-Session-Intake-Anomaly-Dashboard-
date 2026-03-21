import { useState } from 'react';
import { X, Save } from 'lucide-react';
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

interface UpdateVitalsFormProps {
    session: ScheduleItem;
    onClose: () => void;
    onUpdate: () => void;
}

export const UpdateVitalsForm = ({ session, onClose, onUpdate }: UpdateVitalsFormProps) => {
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

    const handleSubmit = async (e: React.FormEvent) => {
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
            // We might not always want to close if it's a persistent side panel, 
            // but for now we follow the existing pattern.
            onClose(); 
        } catch (error) {
            toast.error('Failed to update vitals');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setVitals((prev) => ({
            ...prev,
            [name]: parseFloat(value)
        }));
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                    <h2 className="text-xl font-black text-gray-900 leading-tight">Update Vitals</h2>
                    <p className="text-sm font-bold text-gray-400 mt-1">{session.patient.name}</p>
                </div>
                <button 
                    onClick={onClose} 
                    className="p-2 hover:bg-white rounded-xl transition-colors text-gray-400 hover:text-gray-900 shadow-sm border border-transparent hover:border-gray-100"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-grow overflow-y-auto">
                <div className="space-y-4">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Blood Pressure & Pulse</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-500 uppercase ml-1">Systolic BP</label>
                            <input 
                                type="number" 
                                name="systolicBP" 
                                value={vitals.systolicBP} 
                                onChange={handleChange} 
                                required 
                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 font-bold text-gray-900" 
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-500 uppercase ml-1">Diastolic BP</label>
                            <input 
                                type="number" 
                                name="diastolicBP" 
                                value={vitals.diastolicBP} 
                                onChange={handleChange} 
                                required 
                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 font-bold text-gray-900" 
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-500 uppercase ml-1">Heart Rate</label>
                            <input 
                                type="number" 
                                name="heartRate" 
                                value={vitals.heartRate} 
                                onChange={handleChange} 
                                required 
                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 font-bold text-gray-900" 
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-500 uppercase ml-1">SpO2 (%)</label>
                            <input 
                                type="number" 
                                name="oxygenSaturation" 
                                value={vitals.oxygenSaturation} 
                                onChange={handleChange} 
                                required 
                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 font-bold text-gray-900" 
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Weight & Status</h3>
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-black text-gray-500 uppercase ml-1">Post-Dialysis Weight (kg)</label>
                        <input 
                            type="number" 
                            step="0.1" 
                            value={postWeight} 
                            onChange={(e) => setPostWeight(parseFloat(e.target.value))} 
                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 font-bold text-gray-900" 
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-[11px] font-black text-gray-500 uppercase ml-1">Session Status</label>
                        <select 
                            value={status} 
                            onChange={(e) => setStatus(e.target.value as SessionStatus)}
                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 font-bold text-gray-900 appearance-none cursor-pointer"
                        >
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                </div>
            </form>

            <div className="p-6 bg-gray-50/50 border-t border-gray-100">
                <button 
                    onClick={(e: any) => handleSubmit(e)}
                    disabled={loading} 
                    className="w-full bg-black text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] disabled:opacity-50"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <>
                            <Save className="w-4 h-4" />
                            Save Changes
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};
