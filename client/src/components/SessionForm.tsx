import React, { useState } from 'react';
import { X } from 'lucide-react';
import { SearchableSelect } from './SearchableSelect';
import { sessionService, patientService } from '../services/api';
import toast from 'react-hot-toast';

interface SessionFormProps {
    onClose: () => void;
    onSuccess: () => void;
    inline?: boolean;
}

export const SessionForm: React.FC<SessionFormProps> = ({ onClose, onSuccess, inline }) => {
    const [formData, setFormData] = useState({
        sessionId: '',
        patientId: '',
        machineId: '',
        scheduledDate: '',
        scheduledTime: '',
        preWeight: '',
        postWeight: '',
        systolicBP: '',
        diastolicBP: '',
        heartRate: '',
        duration: '',
        nurseNotes: '',
    });

    const [patients, setPatients] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await patientService.getAll();
                setPatients(response.data);
            } catch (error) {
                toast.error('Failed to load patients');
            }
        };
        fetchPatients();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const scheduledDateTime = new Date(`${formData.scheduledDate}T${formData.scheduledTime}`);

            const payload: any = {
                sessionId: formData.sessionId,
                patientId: formData.patientId,
                machineId: formData.machineId,
                scheduledDate: scheduledDateTime.toISOString(),
                nurseNotes: formData.nurseNotes,
            };

            if (formData.preWeight) payload.preWeight = parseFloat(formData.preWeight);
            if (formData.postWeight) payload.postWeight = parseFloat(formData.postWeight);
            if (formData.duration) payload.duration = parseFloat(formData.duration);

            if (formData.systolicBP && formData.diastolicBP && formData.heartRate) {
                payload.preVitals = {
                    systolicBP: parseInt(formData.systolicBP),
                    diastolicBP: parseInt(formData.diastolicBP),
                    heartRate: parseInt(formData.heartRate),
                };
                // For simplicity, we assume these are also the post-vitals if the session is recorded as completed
                if (formData.postWeight && formData.duration) {
                    payload.postVitals = { ...payload.preVitals };
                }
            }

            await sessionService.create(payload);

            toast.success('Session recorded successfully');
            onSuccess();
            onClose();
        } catch (error) {
            toast.error('Failed to record session');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const content = (
        <div className={`${inline ? '' : 'bg-white rounded-lg max-w-2xl w-full p-6 my-8 shadow-2xl relative'}`}>
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-4xl font-black text-gray-900 tracking-tight">Record Dialysis Session</h2>
                {!inline && (
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Core Info */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
                            <div>
                                <label className="label">Session ID</label>
                                <input type="text" name="sessionId" value={formData.sessionId} onChange={handleChange} required className="input" placeholder="e.g. S001" />
                            </div>
                            <div>
                                <label className="label">Patient</label>
                                <SearchableSelect
                                    options={patients.map(p => ({
                                        value: p._id,
                                        label: `${p.patientId} - ${p.firstName} ${p.lastName}`
                                    }))}
                                    value={formData.patientId}
                                    onChange={(val) => setFormData(prev => ({ ...prev, patientId: val }))}
                                    placeholder="Select a patient"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Machine ID</label>
                                <input type="text" name="machineId" value={formData.machineId} onChange={handleChange} required className="input" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Date</label>
                                    <input type="date" name="scheduledDate" value={formData.scheduledDate} onChange={handleChange} required className="input" />
                                </div>
                                <div>
                                    <label className="label">Time</label>
                                    <input type="time" name="scheduledTime" value={formData.scheduledTime} onChange={handleChange} required className="input" />
                                </div>
                            </div>
                        </div>

                        {/* Clinical Data */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2">Clinical Data (Optional)</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Pre Weight (kg)</label>
                                    <input type="number" step="0.1" name="preWeight" value={formData.preWeight} onChange={handleChange} className="input" />
                                </div>
                                <div>
                                    <label className="label">Post Weight (kg)</label>
                                    <input type="number" step="0.1" name="postWeight" value={formData.postWeight} onChange={handleChange} className="input" />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                <div>
                                    <label className="label">Sys BP</label>
                                    <input type="number" name="systolicBP" value={formData.systolicBP} onChange={handleChange} className="input" />
                                </div>
                                <div>
                                    <label className="label">Dia BP</label>
                                    <input type="number" name="diastolicBP" value={formData.diastolicBP} onChange={handleChange} className="input" />
                                </div>
                                <div>
                                    <label className="label">HR (bpm)</label>
                                    <input type="number" name="heartRate" value={formData.heartRate} onChange={handleChange} className="input" />
                                </div>
                            </div>
                            <div>
                                <label className="label">Duration (hours)</label>
                                <input type="number" step="0.5" name="duration" value={formData.duration} onChange={handleChange} className="input" placeholder="e.g. 4.0" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="label">Nurse Notes</label>
                        <textarea name="nurseNotes" value={formData.nurseNotes} onChange={handleChange} className="input min-h-[100px]" placeholder="Add clinical observations..." />
                    </div>

                    <div className="flex gap-4 pt-6">
                        <button type="submit" disabled={loading} className="btn btn-primary flex-1 py-4 text-lg">
                            {loading ? 'Processing...' : 'Save Session Record'}
                        </button>
                        <button type="button" onClick={onClose} className="btn btn-secondary py-4 px-10 text-lg">Cancel</button>
                    </div>
                </form>
            </div>
    );

    if (inline) return content;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            {content}
        </div>
    );
};