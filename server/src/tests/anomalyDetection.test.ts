import { AnomalyDetectionService } from '../services/anomalyDetection';
import { ANOMALY_THRESHOLDS } from '../config/constants';

describe('AnomalyDetectionService', () => {
    describe('checkWeightGain', () => {
        it('should detect excessive weight gain', () => {
            const patient = { dryWeight: 70 } as any;
            const preWeight = 75; // 7.14% gain

            const result = AnomalyDetectionService.checkWeightGain(patient, preWeight);
            expect(result).toContain('Excessive interdialytic weight gain');
        });

        it('should not flag normal weight gain', () => {
            const patient = { dryWeight: 70 } as any;
            const preWeight = 72; // 2.86% gain

            const result = AnomalyDetectionService.checkWeightGain(patient, preWeight);
            expect(result).toBeNull();
        });
    });

    describe('checkPostDialysisBP', () => {
        it('should detect elevated BP', () => {
            const postVitals = { systolicBP: ANOMALY_THRESHOLDS.POST_DIALYSIS_SBP_MAX + 10 };

            const result = AnomalyDetectionService.checkPostDialysisBP(postVitals);
            expect(result).toContain('Elevated post-dialysis systolic BP');
        });

        it('should not flag normal BP', () => {
            const postVitals = { systolicBP: ANOMALY_THRESHOLDS.POST_DIALYSIS_SBP_MAX - 10 };

            const result = AnomalyDetectionService.checkPostDialysisBP(postVitals);
            expect(result).toBeNull();
        });
    });
});