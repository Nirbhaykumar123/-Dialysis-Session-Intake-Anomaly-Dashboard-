import { UpdateVitalsForm } from './UpdateVitalsForm';
import { ScheduleItem } from '../types';

interface UpdateVitalsModalProps {
    session: ScheduleItem;
    onClose: () => void;
    onUpdate: () => void;
}

export const UpdateVitalsModal = ({ session, onClose, onUpdate }: UpdateVitalsModalProps) => {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
            <div className="max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
                <UpdateVitalsForm 
                    session={session} 
                    onClose={onClose} 
                    onUpdate={onUpdate} 
                />
            </div>
        </div>
    );
};
