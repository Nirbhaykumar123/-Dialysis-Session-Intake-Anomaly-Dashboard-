import React from 'react';
import { Calendar } from 'lucide-react';

interface EmptyStateProps {
    message?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    message = 'No sessions scheduled for today'
}) => {
    return (
        <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No sessions</h3>
            <p className="mt-1 text-sm text-gray-500">{message}</p>
        </div>
    );
};