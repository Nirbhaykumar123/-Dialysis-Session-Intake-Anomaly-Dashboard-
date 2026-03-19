import { ANOMALY_THRESHOLDS } from '../config/constants';
import { IPatient } from '../models/Patient';
import { ISession } from '../models/Session';

export interface AnomalyResult {
    hasAnomalies: boolean;
    anomalies: string[];
}

export class AnomalyDetectionService {
    /**
     * Check for interdialytic weight gain anomaly
     * Formula: ((preWeight - dryWeight) / dryWeight) * 100 > threshold
     */
    static checkWeightGain(patient: IPatient, preWeight: number): string | null {
        if (!preWeight || !patient.dryWeight) return null;

        const weightGainPercentage = ((preWeight - patient.dryWeight) / patient.dryWeight) * 100;

        if (weightGainPercentage > ANOMALY_THRESHOLDS.WEIGHT_GAIN_PERCENTAGE) {
            return `Excessive interdialytic weight gain: ${weightGainPercentage.toFixed(1)}% above dry weight (threshold: ${ANOMALY_THRESHOLDS.WEIGHT_GAIN_PERCENTAGE}%)`;
        }
        return null;
    }

    /**
     * Check for elevated post-dialysis blood pressure
     */
    static checkPostDialysisBP(postVitals: any): string | null {
        if (!postVitals?.systolicBP) return null;

        if (postVitals.systolicBP > ANOMALY_THRESHOLDS.POST_DIALYSIS_SBP_MAX) {
            return `Elevated post-dialysis systolic BP: ${postVitals.systolicBP} mmHg (threshold: ${ANOMALY_THRESHOLDS.POST_DIALYSIS_SBP_MAX} mmHg)`;
        }
        return null;
    }

    /**
     * Check for abnormal session duration
     */
    static checkSessionDuration(session: ISession): string | null {
        if (!session.startTime || !session.endTime) return null;

        const duration = (session.endTime.getTime() - session.startTime.getTime()) / 60000; // minutes

        if (duration < ANOMALY_THRESHOLDS.MIN_SESSION_DURATION) {
            return `Session too short: ${duration} minutes (minimum: ${ANOMALY_THRESHOLDS.MIN_SESSION_DURATION} minutes)`;
        }

        if (duration > ANOMALY_THRESHOLDS.MAX_SESSION_DURATION) {
            return `Session too long: ${duration} minutes (maximum: ${ANOMALY_THRESHOLDS.MAX_SESSION_DURATION} minutes)`;
        }

        return null;
    }

    /**
     * Check all possible anomalies for a session
     */
    static async checkAllAnomalies(
        patient: IPatient,
        session: ISession
    ): Promise<AnomalyResult> {
        const anomalies: string[] = [];

        // Check weight gain anomaly
        if (session.preWeight) {
            const weightAnomaly = this.checkWeightGain(patient, session.preWeight);
            if (weightAnomaly) anomalies.push(weightAnomaly);
        }

        // Check post-dialysis BP anomaly
        if (session.postVitals) {
            const bpAnomaly = this.checkPostDialysisBP(session.postVitals);
            if (bpAnomaly) anomalies.push(bpAnomaly);
        }

        // Check duration anomaly
        const durationAnomaly = this.checkSessionDuration(session);
        if (durationAnomaly) anomalies.push(durationAnomaly);

        return {
            hasAnomalies: anomalies.length > 0,
            anomalies
        };
    }
}