import React, { useState } from 'react';
import { X } from 'lucide-react';
import { patientService } from '../services/api';
import toast from 'react-hot-toast';

interface PatientFormProps {
    onClose: () => void;
    onSuccess: () => void;
    inline?: boolean;
}

export const PatientForm: React.FC<PatientFormProps> = ({ onClose, onSuccess, inline }) => {
    const [formData, setFormData] = useState({
        patientId: '',
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'male',
        dryWeight: '',
        height: '',
        phoneNumber: '',
        emergencyContactName: '',
        emergencyContactRelationship: '',
        emergencyContactPhone: '',
    });

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                patientId: formData.patientId,
                firstName: formData.firstName,
                lastName: formData.lastName,
                dateOfBirth: new Date(formData.dateOfBirth).toISOString(),
                gender: formData.gender,
                dryWeight: parseFloat(formData.dryWeight),
                height: parseFloat(formData.height),
                phoneNumber: formData.phoneNumber,
                emergencyContact: {
                    name: formData.emergencyContactName,
                    relationship: formData.emergencyContactRelationship,
                    phoneNumber: formData.emergencyContactPhone,
                },
            };

            await patientService.create(payload);

            toast.success('Patient registered successfully');
            onSuccess();
            onClose();
        } catch (error) {
            toast.error('Failed to register patient');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const content = (
        <div className={`${inline ? '' : 'bg-white rounded-lg max-w-2xl w-full p-6 my-8 shadow-2xl relative'}`}>
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-4xl font-black text-gray-900 tracking-tight">Register New Patient</h2>
                {!inline && (
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Personal Info */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2 text-blue-600">Personal Information</h3>
                            <div>
                                <label className="label">Patient ID</label>
                                <input type="text" name="patientId" value={formData.patientId} onChange={handleChange} required className="input" placeholder="e.g. PT001" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">First Name</label>
                                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="input" />
                                </div>
                                <div>
                                    <label className="label">Last Name</label>
                                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="input" />
                                </div>
                            </div>
                            <div>
                                <label className="label">Date of Birth</label>
                                <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required className="input" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Gender</label>
                                    <select name="gender" value={formData.gender} onChange={handleChange} required className="input">
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Phone Number</label>
                                    <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="input" />
                                </div>
                            </div>
                        </div>

                        {/* Medical & Emergency */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold border-b pb-2 text-blue-600">Medical & Emergency</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Dry Weight (kg)</label>
                                    <input type="number" step="0.1" name="dryWeight" value={formData.dryWeight} onChange={handleChange} required className="input" />
                                </div>
                                <div>
                                    <label className="label">Height (cm)</label>
                                    <input type="number" step="0.1" name="height" value={formData.height} onChange={handleChange} required className="input" />
                                </div>
                            </div>
                            <div className="pt-2">
                                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Emergency Contact</h4>
                                <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                    <div>
                                        <label className="label">Name</label>
                                        <input type="text" name="emergencyContactName" value={formData.emergencyContactName} onChange={handleChange} required className="input bg-white" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="label">Relationship</label>
                                            <input type="text" name="emergencyContactRelationship" value={formData.emergencyContactRelationship} onChange={handleChange} required className="input bg-white" />
                                        </div>
                                        <div>
                                            <label className="label">Phone</label>
                                            <input type="tel" name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={handleChange} required className="input bg-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button type="submit" disabled={loading} className="btn btn-primary flex-1 py-3 text-lg">
                            {loading ? 'Registering...' : 'Register Patient'}
                        </button>
                        <button type="button" onClick={onClose} className="btn btn-secondary py-3 px-8 text-lg">Cancel</button>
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
