import express, { Request, Response } from 'express';
import Patient from '../models/Patient';
import Session from '../models/Session';
import { SESSION_STATUS } from '../config/constants';

const router = express.Router();

router.get('/dashboard-summary', async (req: Request, res: Response) => {
    try {
        // 1. Total Patients
        const totalPatients = await Patient.countDocuments();

        // 2. Patient Distribution (by Gender)
        const genderStats = await Patient.aggregate([
            { $group: { _id: '$gender', count: { $sum: 1 } } }
        ]);

        const distributionColors: Record<string, string> = {
            male: '#6366f1',
            female: '#a855f7',
            other: '#f59e0b'
        };

        const patientDistribution = genderStats.map(stat => ({
            name: stat._id.charAt(0).toUpperCase() + stat._id.slice(1),
            value: stat.count,
            color: distributionColors[stat._id] || '#cbd5e1'
        }));

        // 3. Total Checkup (Session Status)
        const statusStats = await Session.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const statusMapping: Record<string, string> = {
            [SESSION_STATUS.COMPLETED]: 'Finished',
            [SESSION_STATUS.IN_PROGRESS]: 'In Progress',
            [SESSION_STATUS.NOT_STARTED]: 'Pending',
            [SESSION_STATUS.CANCELED]: 'Canceled'
        };

        const statusColors: Record<string, string> = {
            [SESSION_STATUS.COMPLETED]: '#10b981',
            [SESSION_STATUS.IN_PROGRESS]: '#3b82f6',
            [SESSION_STATUS.NOT_STARTED]: '#e5e7eb',
            [SESSION_STATUS.CANCELED]: '#ef4444'
        };

        const checkupStatus = Object.values(SESSION_STATUS).map(status => {
            const stat = statusStats.find(s => s._id === status);
            return {
                name: statusMapping[status] || status,
                value: stat ? stat.count : 0,
                color: statusColors[status] || '#cbd5e1'
            };
        });

        // 4. Session Trends (Last 10 days for example)
        const tenDaysAgo = new Date();
        tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
        tenDaysAgo.setHours(0, 0, 0, 0);

        const trendStats = await Session.aggregate([
            { 
                $match: { 
                    scheduledDate: { $gte: tenDaysAgo } 
                } 
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$scheduledDate" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const sessionTrends = trendStats.map(stat => ({
            name: new Date(stat._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: stat.count
        }));

        res.json({
            totalPatients,
            patientDistribution,
            checkupStatus,
            sessionTrends
        });
    } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

export default router;
