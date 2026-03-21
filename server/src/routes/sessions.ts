import express, { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import Session from '../models/Session';
import Patient from '../models/Patient';
import { AnomalyDetectionService } from '../services/anomalyDetection';
import { SESSION_STATUS } from '../config/constants';
import { calculateEffectiveStatus } from '../utils/sessionStatus';

const router = express.Router();

// Validation rules
const sessionValidation = [
    body('sessionId').notEmpty().withMessage('Session ID is required'),
    body('patientId').notEmpty().withMessage('Patient ID is required'),
    body('machineId').notEmpty().withMessage('Machine ID is required'),
    body('scheduledDate').isISO8601().withMessage('Valid scheduled date is required'),
];

// Create a new session
router.post('/', sessionValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const patient = await Patient.findById(req.body.patientId);
        if (!patient) {
            res.status(404).json({ error: 'Patient not found' });
            return;
        }

        const sessionData = { ...req.body };
        const now = new Date();
        const scheduledDate = new Date(sessionData.scheduledDate);
        
        // Handle duration and completion
        // ONLY allow COMPLETED status if it's NOT in the future
        if (sessionData.duration && sessionData.postWeight && sessionData.preWeight && scheduledDate <= now) {
            sessionData.status = SESSION_STATUS.COMPLETED;
            sessionData.startTime = sessionData.scheduledDate ? new Date(sessionData.scheduledDate) : new Date();
            const endTime = new Date(sessionData.startTime);
            endTime.setMinutes(endTime.getMinutes() + (parseFloat(sessionData.duration) * 60));
            sessionData.endTime = endTime;
        } else {
            sessionData.status = SESSION_STATUS.NOT_STARTED;
            // Clear duration/postWeight if it's for the future to avoid invalid state
            if (scheduledDate > now) {
                delete sessionData.duration;
                delete sessionData.postWeight;
                delete sessionData.postVitals;
            }
        }

        const session = new Session(sessionData);

        await session.save();

        // If completed, check for anomalies
        if (session.status === SESSION_STATUS.COMPLETED) {
            const anomalyResult = await AnomalyDetectionService.checkAllAnomalies(patient, session);
            session.anomalies = anomalyResult.anomalies;
            await session.save();
        }

        res.status(201).json(session);
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({ error: 'Failed to create session' });
    }
});

// Start a session
router.patch('/:id/start', async (req: Request, res: Response) => {
    try {
        const session = await Session.findById(req.params.id);
        if (!session) {
            res.status(404).json({ error: 'Session not found' });
            return;
        }

        session.startTime = new Date();
        session.status = SESSION_STATUS.IN_PROGRESS;
        await session.save();

        res.json(session);
    } catch (error) {
        res.status(500).json({ error: 'Failed to start session' });
    }
});

// Add nurse notes — must be defined before /:id (PATCH) to avoid conflict
router.patch('/:id/notes', async (req: Request, res: Response) => {
    try {
        const { notes } = req.body;
        const session = await Session.findById(req.params.id);

        if (!session) {
            res.status(404).json({ error: 'Session not found' });
            return;
        }

        session.nurseNotes = notes;
        await session.save();

        res.json(session);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update notes' });
    }
});

// Update session with vitals and notes
router.patch('/:id', async (req: Request, res: Response) => {
    try {
        const session = await Session.findById(req.params.id);
        if (!session) {
            res.status(404).json({ error: 'Session not found' });
            return;
        }

        const updates = req.body;

        // Update fields
        if (updates.preWeight !== undefined) session.preWeight = updates.preWeight;
        if (updates.postWeight !== undefined) session.postWeight = updates.postWeight;
        if (updates.preVitals) session.preVitals = updates.preVitals;
        if (updates.postVitals) session.postVitals = updates.postVitals;
        if (updates.nurseNotes !== undefined) session.nurseNotes = updates.nurseNotes;
        if (updates.complications) session.complications = updates.complications;

        await session.save();

        // Check for anomalies if session is being completed
        if (updates.status === SESSION_STATUS.COMPLETED) {
            session.status = SESSION_STATUS.COMPLETED;
            session.endTime = new Date();
            await session.save();

            const patient = await Patient.findById(session.patientId);
            if (patient) {
                const anomalyResult = await AnomalyDetectionService.checkAllAnomalies(patient, session);
                session.anomalies = anomalyResult.anomalies;
                await session.save();
            }
        }

        res.json(session);
    } catch (error) {
        console.error('Error updating session:', error);
        res.status(500).json({ error: 'Failed to update session' });
    }
});

// Get all sessions (for history)
router.get('/', async (_req: Request, res: Response) => {
    try {
        const sessions = await Session.find()
            .populate('patientId')
            .sort({ scheduledDate: -1 });
        
        const enhancedSessions = await Promise.all(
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

        res.json(enhancedSessions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch sessions history' });
    }
});

// Get session by ID
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const session = await Session.findById(req.params.id).populate('patientId');
        if (!session) {
            res.status(404).json({ error: 'Session not found' });
            return;
        }

        // Check anomalies for this session
        const patient = session.patientId as any;
        const anomalyResult = await AnomalyDetectionService.checkAllAnomalies(patient, session);

        res.json({
            ...session.toObject(),
            status: calculateEffectiveStatus(session),
            anomalies: anomalyResult.anomalies,
            hasAnomalies: anomalyResult.hasAnomalies
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch session' });
    }
});

export default router;