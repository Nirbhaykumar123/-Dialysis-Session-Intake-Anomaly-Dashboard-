import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import Patient from '../models/Patient';
import Session from '../models/Session';
import { AnomalyDetectionService } from '../services/anomalyDetection';
import { calculateEffectiveStatus } from '../utils/sessionStatus';

const router = express.Router();

// Validation rules
const patientValidation = [
    body('patientId').notEmpty().withMessage('Patient ID is required'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
    body('dryWeight').isFloat({ min: 0 }).withMessage('Dry weight must be a positive number'),
    body('height').isFloat({ min: 0 }).withMessage('Height must be a positive number'),
    body('phoneNumber').notEmpty().withMessage('Phone number is required'),
    body('emergencyContact.name').notEmpty(),
    body('emergencyContact.relationship').notEmpty(),
    body('emergencyContact.phoneNumber').notEmpty(),
];

// Register a new patient
router.post('/', patientValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const patient = new Patient(req.body);
        await patient.save();
        res.status(201).json(patient);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create patient' });
    }
});

// Get all patients
router.get('/', async (_req: Request, res: Response) => {
    try {
        const patients = await Patient.find().sort({ lastName: 1, firstName: 1 });
        res.json(patients);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch patients' });
    }
});

// IMPORTANT: Static routes (/schedule/today) MUST be defined before parameterized
// routes (/:id), otherwise Express will match "schedule" as an id param.

// Get all patients with today's schedule
router.get('/schedule/today', async (req: Request, res: Response) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sessions = await Session.find({
            scheduledDate: {
                $gte: today,
                $lt: tomorrow
            }
        })
            .populate('patientId')
            .sort({ scheduledDate: 1 });

        // Group by patient and add anomaly detection
        const schedule = await Promise.all(
            sessions.map(async (session) => {
                const patient = session.patientId as any;
                const anomalyResult = await AnomalyDetectionService.checkAllAnomalies(patient, session);

                return {
                    id: session._id,
                    sessionId: session.sessionId,
                    patient: {
                        id: patient._id,
                        patientId: patient.patientId,
                        name: `${patient.firstName} ${patient.lastName}`,
                        dryWeight: patient.dryWeight
                    },
                    machineId: session.machineId,
                    scheduledTime: session.scheduledDate,
                    startTime: session.startTime,
                    endTime: session.endTime,
                    preWeight: session.preWeight,
                    postWeight: session.postWeight,
                    preVitals: session.preVitals,
                    postVitals: session.postVitals,
                    status: calculateEffectiveStatus(session),
                    nurseNotes: session.nurseNotes,
                    anomalies: anomalyResult.anomalies,
                    hasAnomalies: anomalyResult.hasAnomalies
                };
            })
        );

        // Filter by anomalies if requested
        const { showAnomaliesOnly } = req.query;
        const filteredSchedule = showAnomaliesOnly === 'true'
            ? schedule.filter(s => s.hasAnomalies)
            : schedule;

        res.json({
            date: today,
            totalSessions: sessions.length,
            sessions: filteredSchedule
        });
    } catch (error) {
        // Return empty schedule instead of 500 if DB is down
        res.status(200).json({ 
            success: false,
            message: "Database connection failed, showing empty schedule",
            sessions: [] 
        });
    }
});

// Get patient by ID
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            res.status(404).json({ error: 'Patient not found' });
            return;
        }
        res.json(patient);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch patient' });
    }
});

// Get today's schedule for a specific patient with anomalies
router.get('/:id/today-schedule', async (req: Request, res: Response) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            res.status(404).json({ error: 'Patient not found' });
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sessions = await Session.find({
            patientId: patient._id,
            scheduledDate: {
                $gte: today,
                $lt: tomorrow
            }
        }).sort({ scheduledDate: 1 });

        // Enhance sessions with anomaly detection
        const enhancedSessions = await Promise.all(
            sessions.map(async (session) => {
                const anomalyResult = await AnomalyDetectionService.checkAllAnomalies(patient, session);
                return {
                    id: session._id,
                    ...session.toObject(),
                    status: calculateEffectiveStatus(session),
                    anomalies: anomalyResult.anomalies,
                    hasAnomalies: anomalyResult.hasAnomalies
                };
            })
        );

        res.json({
            patient,
            sessions: enhancedSessions,
            date: today
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch schedule' });
    }
});

export default router;