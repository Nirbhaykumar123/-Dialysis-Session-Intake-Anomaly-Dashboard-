// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PatientCard } from '../components/PatientCard';
import { ScheduleItem } from '../types';

// Mock Lucide icons to avoid rendering issues in tests
vi.mock('lucide-react', () => ({
    AlertTriangle: () => <div data-testid="alert-icon" />,
    Clock: () => <div data-testid="clock-icon" />,
    CheckCircle: () => <div data-testid="check-icon" />,
    Play: () => <div data-testid="play-icon" />,
}));

const mockSession: ScheduleItem = {
    id: '1',
    sessionId: 'S001',
    patient: {
        id: 'p1',
        patientId: 'PT001',
        name: 'John Doe',
        dryWeight: 70,
    },
    machineId: 'M1',
    scheduledTime: new Date().toISOString(),
    status: 'not_started',
    hasAnomalies: false,
    anomalies: [],
};

describe('PatientCard', () => {
    it('renders basic patient information', () => {
        render(<PatientCard session={mockSession} onUpdate={() => {}} />);
        
        expect(screen.getByText('John Doe')).toBeDefined();
        expect(screen.getByText('ID: PT001')).toBeDefined();
        expect(screen.getByText('Machine: M1')).toBeDefined();
    });

    it('highlights anomalies when present', () => {
        const sessionWithAnomalies = {
            ...mockSession,
            hasAnomalies: true,
            anomalies: ['High Weight Gain', 'Elevated BP'],
        };

        render(<PatientCard session={sessionWithAnomalies} onUpdate={() => {}} />);
        
        expect(screen.getByText('Anomalies Detected')).toBeDefined();
        expect(screen.getByText('High Weight Gain')).toBeDefined();
        expect(screen.getByText('Elevated BP')).toBeDefined();
        
        // Check for red border class (via clsx it should be there)
        const CardElement = screen.getByText('John Doe').closest('.border-l-4');
        expect(CardElement?.className).toContain('border-red-500');
    });

    it('shows correct status icon', () => {
        const { rerender } = render(<PatientCard session={mockSession} onUpdate={() => {}} />);
        expect(screen.getByTestId('clock-icon')).toBeDefined();

        const inProgressSession = { ...mockSession, status: 'in_progress' };
        rerender(<PatientCard session={inProgressSession} onUpdate={() => {}} />);
        expect(screen.getByTestId('play-icon')).toBeDefined();

        const completedSession = { ...mockSession, status: 'completed' };
        rerender(<PatientCard session={completedSession} onUpdate={() => {}} />);
        expect(screen.getByTestId('check-icon')).toBeDefined();
    });
});
