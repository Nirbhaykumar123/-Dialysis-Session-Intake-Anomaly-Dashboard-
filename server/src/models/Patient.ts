import mongoose, { Schema, Document } from 'mongoose';

export interface IPatient extends Document {
    patientId: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    gender: 'male' | 'female' | 'other';
    dryWeight: number; // in kg
    height: number; // in cm
    phoneNumber: string;
    email?: string;
    emergencyContact: {
        name: string;
        relationship: string;
        phoneNumber: string;
    };
    medicalHistory?: string[];
    createdAt: Date;
    updatedAt: Date;
}

const PatientSchema: Schema = new Schema({
    patientId: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    dryWeight: { type: Number, required: true, min: 0 },
    height: { type: Number, required: true, min: 0 },
    phoneNumber: { type: String, required: true },
    email: { type: String, lowercase: true, trim: true },
    emergencyContact: {
        name: { type: String, required: true },
        relationship: { type: String, required: true },
        phoneNumber: { type: String, required: true }
    },
    medicalHistory: [{ type: String }],
}, {
    timestamps: true
});

// Create indexes for common queries
PatientSchema.index({ patientId: 1 });
PatientSchema.index({ lastName: 1, firstName: 1 });

export default mongoose.model<IPatient>('Patient', PatientSchema);