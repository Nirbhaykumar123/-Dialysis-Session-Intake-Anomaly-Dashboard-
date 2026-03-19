import mongoose, { Schema, Document } from 'mongoose';
import { SESSION_STATUS } from '../config/constants';

export interface IVitalSigns {
    systolicBP: number;
    diastolicBP: number;
    heartRate: number;
    temperature?: number;
    oxygenSaturation?: number;
}

export interface ISession extends Document {
    sessionId: string;
    patientId: mongoose.Types.ObjectId;
    machineId: string;
    scheduledDate: Date;
    startTime?: Date;
    endTime?: Date;
    preWeight?: number; // in kg
    postWeight?: number; // in kg
    preVitals?: IVitalSigns;
    postVitals?: IVitalSigns;
    status: typeof SESSION_STATUS[keyof typeof SESSION_STATUS];
    nurseNotes?: string;
    complications?: string[];
    anomalies?: string[];
    createdAt: Date;
    updatedAt: Date;
}

const VitalSignsSchema = new Schema({
    systolicBP: { type: Number, required: true, min: 0, max: 300 },
    diastolicBP: { type: Number, required: true, min: 0, max: 200 },
    heartRate: { type: Number, required: true, min: 0, max: 250 },
    temperature: { type: Number, min: 30, max: 45 },
    oxygenSaturation: { type: Number, min: 0, max: 100 }
});

const SessionSchema: Schema = new Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    patientId: {
        type: Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    machineId: { type: String, required: true },
    scheduledDate: { type: Date, required: true },
    startTime: { type: Date },
    endTime: { type: Date },
    preWeight: { type: Number, min: 0 },
    postWeight: { type: Number, min: 0 },
    preVitals: { type: VitalSignsSchema },
    postVitals: { type: VitalSignsSchema },
    status: {
        type: String,
        enum: Object.values(SESSION_STATUS),
        default: SESSION_STATUS.NOT_STARTED
    },
    nurseNotes: { type: String },
    complications: [{ type: String }],
    anomalies: [{ type: String }]
}, {
    timestamps: true
});

// Calculate duration in minutes
SessionSchema.virtual('durationMinutes').get(function (this: ISession) {
    if (this.startTime && this.endTime) {
        return Math.round((this.endTime.getTime() - this.startTime.getTime()) / 60000);
    }
    return null;
});

// Create indexes
SessionSchema.index({ sessionId: 1 });
SessionSchema.index({ patientId: 1, scheduledDate: -1 });
SessionSchema.index({ scheduledDate: 1, status: 1 });
SessionSchema.index({ machineId: 1 });

export default mongoose.model<ISession>('Session', SessionSchema);