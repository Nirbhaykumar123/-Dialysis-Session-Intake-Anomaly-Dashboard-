import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Patient from './models/Patient';
import Session from './models/Session';
import { SESSION_STATUS } from './config/constants';

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI!, { family: 4 });
        console.log('Connected to MongoDB');

        // Clear existing data
        await Patient.deleteMany({});
        await Session.deleteMany({});
        console.log('Cleared existing data');

        // Create sample patients
        const patients = await Patient.create([
            {
                patientId: 'PT001',
                firstName: 'John',
                lastName: 'Smith',
                dateOfBirth: new Date('1950-05-15'),
                gender: 'male',
                dryWeight: 70.5,
                height: 175,
                phoneNumber: '555-0101',
                emergencyContact: {
                    name: 'Mary Smith',
                    relationship: 'Spouse',
                    phoneNumber: '555-0102'
                }
            },
            {
                patientId: 'PT002',
                firstName: 'Emma',
                lastName: 'Johnson',
                dateOfBirth: new Date('1965-08-22'),
                gender: 'female',
                dryWeight: 65.2,
                height: 165,
                phoneNumber: '555-0201',
                emergencyContact: {
                    name: 'Robert Johnson',
                    relationship: 'Son',
                    phoneNumber: '555-0202'
                }
            },
            {
                patientId: 'PT003',
                firstName: 'Robert',
                lastName: 'Williams',
                dateOfBirth: new Date('1948-11-30'),
                gender: 'male',
                dryWeight: 82.0,
                height: 180,
                phoneNumber: '555-0301',
                emergencyContact: {
                    name: 'Sarah Williams',
                    relationship: 'Daughter',
                    phoneNumber: '555-0302'
                }
            }
        ]);

        console.log('Created patients');

        // Create sessions for today
        const todayBase = new Date();
        todayBase.setHours(0, 0, 0, 0);

        const session1Start = new Date(todayBase); session1Start.setHours(8, 0, 0, 0);
        const session1End = new Date(todayBase); session1End.setHours(12, 0, 0, 0);
        const session2Start = new Date(todayBase); session2Start.setHours(10, 0, 0, 0);
        const session3Scheduled = new Date(todayBase); session3Scheduled.setHours(13, 0, 0, 0);

        await Session.create([
            {
                sessionId: 'S001',
                patientId: patients[0]._id,
                machineId: 'M001',
                scheduledDate: session1Start,
                preWeight: 74.2,
                postWeight: 71.0,
                preVitals: {
                    systolicBP: 135,
                    diastolicBP: 85,
                    heartRate: 72,
                    oxygenSaturation: 98
                },
                postVitals: {
                    systolicBP: 145, // Elevated BP
                    diastolicBP: 88,
                    heartRate: 70,
                    oxygenSaturation: 97
                },
                status: SESSION_STATUS.COMPLETED,
                startTime: session1Start,
                endTime: session1End,
                nurseNotes: 'Patient tolerated well'
            },
            {
                sessionId: 'S002',
                patientId: patients[1]._id,
                machineId: 'M002',
                scheduledDate: session2Start,
                preWeight: 71.5,
                postWeight: 66.0,
                preVitals: {
                    systolicBP: 128,
                    diastolicBP: 82,
                    heartRate: 75,
                    oxygenSaturation: 99
                },
                postVitals: {
                    systolicBP: 118,
                    diastolicBP: 75,
                    heartRate: 72,
                    oxygenSaturation: 98
                },
                status: SESSION_STATUS.IN_PROGRESS,
                startTime: session2Start,
                nurseNotes: ''
            },
            {
                sessionId: 'S003',
                patientId: patients[2]._id,
                machineId: 'M003',
                scheduledDate: session3Scheduled,
                status: SESSION_STATUS.NOT_STARTED,
                nurseNotes: ''
            }
        ]);

        console.log('Created sessions');
        console.log('Seeding completed successfully');
    } catch (error) {
        console.error('Seeding error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

seedData();