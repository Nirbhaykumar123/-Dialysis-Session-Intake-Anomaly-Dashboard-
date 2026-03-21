import { SESSION_STATUS } from '../config/constants';

/**
 * Calculates the effective status of a session based on current time and recorded data.
 * 
 * Logic:
 * 1. If status is already COMPLETED or CANCELED, return it.
 * 2. If it's the future (now < scheduledDate), always return NOT_STARTED (Pending).
 * 3. If now >= scheduledDate:
 *    - If postWeight and duration are NOT recorded, it's IN_PROGRESS.
 *    - If postWeight and duration ARE recorded, it's COMPLETED.
 */
export const calculateEffectiveStatus = (session: any): string => {
    // If explicitly completed, canceled, or already in progress (e.g. manually started), respect that
    if (session.status === SESSION_STATUS.COMPLETED || 
        session.status === SESSION_STATUS.CANCELED || 
        session.status === SESSION_STATUS.IN_PROGRESS) {
        return session.status;
    }

    const now = new Date();
    const scheduledDate = new Date(session.scheduledDate);

    if (now < scheduledDate) {
        return SESSION_STATUS.NOT_STARTED;
    }

    // It's the past or present
    // If we have end-of-session data, it's completed
    if (session.postWeight && session.duration) {
        return SESSION_STATUS.COMPLETED;
    }

    // Otherwise, it's in progress (since time has passed)
    return SESSION_STATUS.IN_PROGRESS;
};
