// Clinical thresholds for anomaly detection
export const ANOMALY_THRESHOLDS = {
    // Interdialytic weight gain (percentage above dry weight)
    // Based on clinical guidelines: >5% dry weight is concerning
    WEIGHT_GAIN_PERCENTAGE: 5.0,

    // Post-dialysis systolic BP (mmHg)
    // Based on KDOQI guidelines: >140 mmHg is elevated
    POST_DIALYSIS_SBP_MAX: 140,

    // Session duration (minutes)
    // Standard dialysis session is 3-4 hours
    MIN_SESSION_DURATION: 180, // 3 hours
    MAX_SESSION_DURATION: 300, // 5 hours
    TARGET_DURATION: 240, // 4 hours
};

export const SESSION_STATUS = {
    NOT_STARTED: 'not_started',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELED: 'canceled',
} as const;

export const VITAL_SIGNS = {
    SYSTOLIC_MIN: 90,
    SYSTOLIC_MAX: 200,
    DIASTOLIC_MIN: 60,
    DIASTOLIC_MAX: 120,
    HEART_RATE_MIN: 40,
    HEART_RATE_MAX: 150,
};