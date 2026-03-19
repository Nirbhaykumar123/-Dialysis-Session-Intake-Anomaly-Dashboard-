export interface Patient {
    _id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    dryWeight: number;
    height: number;
    phoneNumber: string;
    email?: string;
    emergencyContact: {
        name: string;
        relationship: string;
        phoneNumber: string;
    };
}

export interface VitalSigns {
    systolicBP: number;
    diastolicBP: number;
    heartRate: number;
    temperature?: number;
    oxygenSaturation?: number;
}

export interface Session {
    _id: string;
    sessionId: string;
    patientId: string | Patient;
    machineId: string;
    scheduledDate: string;
    startTime?: string;
    endTime?: string;
    preWeight?: number;
    postWeight?: number;
    preVitals?: VitalSigns;
    postVitals?: VitalSigns;
    status: 'not_started' | 'in_progress' | 'completed';
    nurseNotes?: string;
    complications?: string[];
    anomalies?: string[];
    hasAnomalies?: boolean;
}

export interface ScheduleItem {
    id: string;
    sessionId: string;
    patient: {
        id: string;
        patientId: string;
        name: string;
        dryWeight: number;
    };
    machineId: string;
    scheduledTime: string;
    startTime?: string;
    endTime?: string;
    preWeight?: number;
    postWeight?: number;
    preVitals?: VitalSigns;
    postVitals?: VitalSigns;
    status: string;
    nurseNotes?: string;
    anomalies?: string[];
    hasAnomalies?: boolean;
}

export interface ScheduleResponse {
    date: string;
    totalSessions: number;
    sessions: ScheduleItem[];
}