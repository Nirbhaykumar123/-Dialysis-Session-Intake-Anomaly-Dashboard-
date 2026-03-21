import express, { Request, Response } from 'express';
import Patient from '../models/Patient';
import Session from '../models/Session';
import { SESSION_STATUS } from '../config/constants';

const router = express.Router();

router.get('/dashboard-summary', async (req: Request, res: Response) => {
    try {
        const { gender, year, status } = req.query;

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

        const checkupStatus = Object.values(SESSION_STATUS).map(s => {
            const stat = statusStats.find(statItem => statItem._id === s);
            return {
                name: statusMapping[s] || s,
                value: stat ? stat.count : 0,
                color: statusColors[s] || '#cbd5e1'
            };
        });

        // 4. Session Trends
        const queryYear = year ? parseInt(year as string) : new Date().getFullYear();
        const queryMonth = req.query.month ? parseInt(req.query.month as string) : null;
        
        let matchStage: any = {};
        let groupFormat = "%Y-%m-%d";
        let dateView = "day";

        if (queryMonth !== null) {
            // If specific month provided, show daily stats for that month
            const startOfMonth = new Date(queryYear, queryMonth, 1);
            const endOfMonth = new Date(queryYear, queryMonth + 1, 0, 23, 59, 59);
            matchStage.scheduledDate = { $gte: startOfMonth, $lte: endOfMonth };
        } else if (year) {
            // If year provided (but no month), default to daily stats for the current month of that year
            // Or show the whole year monthly if it's too much. 
            // BUT user wants "day as x axis", so I'll show daily stats for the CURRENT month.
            const now = new Date();
            const startOfMonth = new Date(queryYear, now.getMonth(), 1);
            const endOfMonth = new Date(queryYear, now.getMonth() + 1, 0, 23, 59, 59);
            matchStage.scheduledDate = { $gte: startOfMonth, $lte: endOfMonth };
        } else {
            // Default: last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            matchStage.scheduledDate = { $gte: thirtyDaysAgo };
        }

        // Add status filter if specified
        if (status && status !== 'all') {
            matchStage.status = status;
        }

        const trendPipeline: any[] = [
            { $match: matchStage }
        ];

        // Filter by gender if specified
        if (gender && gender !== 'all') {
            trendPipeline.push(
                {
                    $lookup: {
                        from: 'patients',
                        localField: 'patientId',
                        foreignField: '_id',
                        as: 'patient'
                    }
                },
                { $unwind: '$patient' },
                { $match: { 'patient.gender': gender } }
            );
        }

        trendPipeline.push(
            {
                $group: {
                    _id: { $dateToString: { format: groupFormat, date: "$scheduledDate" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        );

        const trendStats = await Session.aggregate(trendPipeline);

        const sessionTrends = trendStats.map(stat => {
            const date = new Date(stat._id);
            return {
                name: date.toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                }),
                value: stat.count
            };
        });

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
