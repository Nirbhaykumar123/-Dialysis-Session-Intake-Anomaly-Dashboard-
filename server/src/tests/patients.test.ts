import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import Patient from '../models/Patient';
import Session from '../models/Session';

describe('Patient API', () => {
    beforeAll(async () => {
        // Connect to a test database if not already connected
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/dialysis_test');
        }
    });

    afterAll(async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
    });

    beforeEach(async () => {
        await Patient.deleteMany({});
        await Session.deleteMany({});
    });

    describe('POST /api/patients', () => {
        it('should create a new patient', async () => {
            const patientData = {
                patientId: 'PT999',
                firstName: 'Test',
                lastName: 'Patient',
                dateOfBirth: '1980-01-01',
                gender: 'male',
                dryWeight: 75.5,
                height: 175,
                phoneNumber: '1234567890',
                emergencyContact: {
                    name: 'Emergency Contact',
                    relationship: 'Spouse',
                    phoneNumber: '0987654321'
                }
            };

            const response = await request(app)
                .post('/api/patients')
                .send(patientData);

            expect(response.status).toBe(201);
            expect(response.body.patientId).toBe('PT999');
            
            const patient = await Patient.findOne({ patientId: 'PT999' });
            expect(patient).toBeDefined();
            expect(patient?.firstName).toBe('Test');
        });

        it('should return 400 for invalid data', async () => {
            const response = await request(app)
                .post('/api/patients')
                .send({ firstName: 'Invalid' });

            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });
    });

    describe('GET /api/patients/schedule/today', () => {
        it('should return empty schedule when no sessions exist', async () => {
            const response = await request(app).get('/api/patients/schedule/today');
            expect(response.status).toBe(200);
            expect(response.body.sessions).toHaveLength(0);
        });

        it('should return today\'s sessions', async () => {
            const patient = await Patient.create({
                patientId: 'PT001',
                firstName: 'John',
                lastName: 'Doe',
                dateOfBirth: '1970-01-01',
                gender: 'male',
                dryWeight: 70,
                height: 170,
                phoneNumber: '1234567890',
                emergencyContact: { name: 'E', relationship: 'R', phoneNumber: 'P' }
            });

            const today = new Date();
            today.setHours(10, 0, 0, 0);

            await Session.create({
                sessionId: 'S001',
                patientId: patient._id,
                machineId: 'M1',
                scheduledDate: today,
                status: 'not_started'
            });

            const response = await request(app).get('/api/patients/schedule/today');
            expect(response.status).toBe(200);
            expect(response.body.sessions).toHaveLength(1);
            expect(response.body.sessions[0].patient.name).toBe('John Doe');
        });
    });
});
