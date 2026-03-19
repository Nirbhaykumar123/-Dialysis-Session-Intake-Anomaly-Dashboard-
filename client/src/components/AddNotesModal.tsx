import { useState } from 'react';
import { X } from 'lucide-react';
import { sessionService } from '../services/api';
import { ScheduleItem } from '../types';
import toast from 'react-hot-toast';

interface AddNotesModalProps {
    session: ScheduleItem;
    onClose: () => void;
    onUpdate: () => void;
}

export const AddNotesModal = ({ session, onClose, onUpdate }: AddNotesModalProps) => {
    const [loading, setLoading] = useState(false);
    const [notes, setNotes] = useState(session.nurseNotes || '');

    const handleSubmit = async (e: { preventDefault: () => void }) => {
        e.preventDefault();
        setLoading(true);

        try {
            await sessionService.addNotes(session.id, notes);
            toast.success('Notes added successfully');
            onUpdate();
            onClose();
        } catch (error) {
            toast.error('Failed to add notes');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Nurse Notes - {session.patient.name}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Observations / Complications
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="input min-h-[150px] w-full p-2 border rounded"
                            placeholder="Enter session notes here..."
                            required
                        />
                    </div>

                    <div className="flex gap-2 pt-4">
                        <button type="submit" disabled={loading} className="btn btn-primary flex-1">
                            {loading ? 'Saving...' : 'Save Notes'}
                        </button>
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
