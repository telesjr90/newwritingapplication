import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';
import { ErrorHandler } from '@/utils/errorHandler';

interface UserAction {
    type: string;
    timestamp: number;
    duration?: number;
    context?: any;
    successful: boolean;
}

interface UserFeedback {
    type: 'suggestion' | 'analysis' | 'interface' | 'performance' | 'other';
    rating: number;
    comment?: string;
    timestamp: number;
    context?: any;
}

interface UserPreferences {
    theme: 'light' | 'dark' | 'system';
    fontSize: number;
    analysisDetail: 'basic' | 'detailed' | 'expert';
    autoSave: boolean;
    notificationLevel: 'minimal' | 'moderate' | 'detailed';
    customShortcuts: { [key: string]: string };
}

interface UserMetrics {
    averageResponseTime: number;
    successRate: number;
    satisfactionScore: number;
    engagementLevel: number;
    featureUsage: Map<string, number>;
    painPoints: Array<{
        feature: string;
        frequency: number;
        severity: number;
    }>;
}

export class UserExperienceManager {
    private static instance: UserExperienceManager;
    private readonly errorHandler: ErrorHandler;
    private readonly actionHistory: UserAction[] = [];
    private readonly feedbackHistory: UserFeedback[] = [];
    private readonly userPreferences: Map<string, UserPreferences> = new Map();
    private readonly sessionMetrics: Map<string, UserMetrics> = new Map();
    private readonly featureUsageThresholds: Map<string, number> = new Map();
    private readonly satisfactionThresholds = {
        excellent: 4.5,
        good: 4.0,
        acceptable: 3.5,
        needsImprovement: 3.0
    };

    private constructor() {
        this.errorHandler = ErrorHandler.getInstance();
        this.initializeFeatureThresholds();
    }

    static getInstance(): UserExperienceManager {
        if (!UserExperienceManager.instance) {
            UserExperienceManager.instance = new UserExperienceManager();
        }
        return UserExperienceManager.instance;
    }

    private initializeFeatureThresholds(): void {
        this.featureUsageThresholds.set('theme_analysis', 10);
        this.featureUsageThresholds.set('relationship_analysis', 8);
        this.featureUsageThresholds.set('suggestion_generation', 15);
        this.featureUsageThresholds.set('context_validation', 12);
    }

    trackUserAction(
        userId: string,
        action: Omit<UserAction, 'timestamp'>
    ): void {
        const measurementId = 'user-action-tracking';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const userAction: UserAction = {
                ...action,
                timestamp: Date.now()
            };
            this.actionHistory.push(userAction);

            // Update session metrics
            this.updateSessionMetrics(userId, userAction);

            // Check for potential pain points
            this.analyzePainPoints(userId, userAction);

            // Log action for analysis
            logger.info('User action tracked', { userId, action: userAction });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'UserExperienceManager',
                operation: 'trackUserAction',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    recordFeedback(
        userId: string,
        feedback: Omit<UserFeedback, 'timestamp'>
    ): void {
        const measurementId = 'feedback-recording';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const userFeedback: UserFeedback = {
                ...feedback,
                timestamp: Date.now()
            };
            this.feedbackHistory.push(userFeedback);

            // Update satisfaction metrics
            this.updateSatisfactionMetrics(userId, userFeedback);

            // Analyze feedback for improvements
            this.analyzeFeedback(userFeedback);

            // Log feedback for analysis
            logger.info('User feedback recorded', { userId, feedback: userFeedback });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'UserExperienceManager',
                operation: 'recordFeedback',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    updateUserPreferences(
        userId: string,
        preferences: Partial<UserPreferences>
    ): void {
        const measurementId = 'preferences-update';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const currentPreferences = this.userPreferences.get(userId) || {
                theme: 'system',
                fontSize: 14,
                analysisDetail: 'detailed',
                autoSave: true,
                notificationLevel: 'moderate',
                customShortcuts: {}
            };

            const updatedPreferences = {
                ...currentPreferences,
                ...preferences
            };

            this.userPreferences.set(userId, updatedPreferences);
            this.applyUserPreferences(userId, updatedPreferences);

            logger.info('User preferences updated', { userId, preferences: updatedPreferences });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'UserExperienceManager',
                operation: 'updateUserPreferences',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private updateSessionMetrics(
        userId: string,
        action: UserAction
    ): void {
        const currentMetrics = this.sessionMetrics.get(userId) || {
            averageResponseTime: 0,
            successRate: 1,
            satisfactionScore: 0,
            engagementLevel: 0,
            featureUsage: new Map<string, number>(),
            painPoints: []
        };

        // Update response time
        if (action.duration) {
            const newAvgTime = (currentMetrics.averageResponseTime + action.duration) / 2;
            currentMetrics.averageResponseTime = newAvgTime;
        }

        // Update success rate
        const totalActions = this.actionHistory.filter(a => 
            a.timestamp > Date.now() - 24 * 60 * 60 * 1000
        ).length;
        const successfulActions = this.actionHistory.filter(a => 
            a.timestamp > Date.now() - 24 * 60 * 60 * 1000 && a.successful
        ).length;
        currentMetrics.successRate = successfulActions / totalActions;

        // Update feature usage
        const featureCount = currentMetrics.featureUsage.get(action.type) || 0;
        currentMetrics.featureUsage.set(action.type, featureCount + 1);

        // Update engagement level
        currentMetrics.engagementLevel = this.calculateEngagementLevel(userId);

        this.sessionMetrics.set(userId, currentMetrics);
    }

    private updateSatisfactionMetrics(
        userId: string,
        feedback: UserFeedback
    ): void {
        const currentMetrics = this.sessionMetrics.get(userId);
        if (!currentMetrics) {return;}

        // Update satisfaction score with weighted average
        const currentScore = currentMetrics.satisfactionScore;
        const weight = 0.7; // Give more weight to recent feedback
        currentMetrics.satisfactionScore = 
            (currentScore * (1 - weight)) + (feedback.rating * weight);

        // Update pain points if low rating
        if (feedback.rating < this.satisfactionThresholds.acceptable) {
            this.addPainPoint(currentMetrics, feedback);
        }

        this.sessionMetrics.set(userId, currentMetrics);
    }

    private addPainPoint(
        metrics: UserMetrics,
        feedback: UserFeedback
    ): void {
        const existingPainPoint = metrics.painPoints.find(p => 
            p.feature === feedback.type
        );

        if (existingPainPoint) {
            existingPainPoint.frequency++;
            existingPainPoint.severity = 
                (existingPainPoint.severity + (5 - feedback.rating)) / 2;
        } else {
            metrics.painPoints.push({
                feature: feedback.type,
                frequency: 1,
                severity: 5 - feedback.rating
            });
        }

        // Sort pain points by severity * frequency
        metrics.painPoints.sort((a, b) => 
            (b.severity * b.frequency) - (a.severity * a.frequency)
        );
    }

    private calculateEngagementLevel(userId: string): number {
        const recentActions = this.actionHistory.filter(action =>
            action.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
        );

        if (recentActions.length === 0) {return 0;}

        // Factor 1: Action frequency (30%)
        const actionsPerDay = recentActions.length / 7;
        const frequencyScore = Math.min(actionsPerDay / 10, 1);

        // Factor 2: Feature diversity (30%)
        const uniqueFeatures = new Set(recentActions.map(a => a.type)).size;
        const diversityScore = uniqueFeatures / this.featureUsageThresholds.size;

        // Factor 3: Success rate (20%)
        const successfulActions = recentActions.filter(a => a.successful).length;
        const successScore = successfulActions / recentActions.length;

        // Factor 4: Feedback participation (20%)
        const userFeedback = this.feedbackHistory.filter(f =>
            f.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
        ).length;
        const feedbackScore = Math.min(userFeedback / 5, 1);

        return (
            frequencyScore * 0.3 +
            diversityScore * 0.3 +
            successScore * 0.2 +
            feedbackScore * 0.2
        );
    }

    private analyzePainPoints(
        userId: string,
        action: UserAction
    ): void {
        if (!action.successful) {
            const metrics = this.sessionMetrics.get(userId);
            if (!metrics) {return;}

            // Check if this is a recurring issue
            const painPoint = metrics.painPoints.find(p => p.feature === action.type);
            if (painPoint) {
                painPoint.frequency++;
                this.handleRecurringPainPoint(userId, painPoint);
            } else {
                metrics.painPoints.push({
                    feature: action.type,
                    frequency: 1,
                    severity: 1
                });
            }

            this.sessionMetrics.set(userId, metrics);
        }
    }

    private handleRecurringPainPoint(
        userId: string,
        painPoint: { feature: string; frequency: number; severity: number }
    ): void {
        if (painPoint.frequency >= 3) {
            // Suggest tutorial or help
            this.suggestHelp(userId, painPoint.feature);

            // Adjust feature behavior
            this.adjustFeatureBehavior(userId, painPoint.feature);

            logger.warn('Recurring pain point detected', {
                userId,
                feature: painPoint.feature,
                frequency: painPoint.frequency
            });
        }
    }

    private suggestHelp(userId: string, feature: string): void {
        // Implementation would go here
        logger.info('Suggesting help for feature', { userId, feature });
    }

    private adjustFeatureBehavior(userId: string, feature: string): void {
        // Implementation would go here
        logger.info('Adjusting feature behavior', { userId, feature });
    }

    private analyzeFeedback(feedback: UserFeedback): void {
        if (feedback.rating < this.satisfactionThresholds.acceptable) {
            // Analyze feedback comment for insights
            if (feedback.comment) {
                this.analyzeFeedbackComment(feedback);
            }

            // Check if this is a common issue
            this.checkCommonIssues(feedback);
        }
    }

    private analyzeFeedbackComment(feedback: UserFeedback): void {
        // Implementation would go here
        logger.info('Analyzing feedback comment', { feedback });
    }

    private checkCommonIssues(feedback: UserFeedback): void {
        // Implementation would go here
        logger.info('Checking for common issues', { feedback });
    }

    private applyUserPreferences(
        userId: string,
        preferences: UserPreferences
    ): void {
        // Apply theme
        document.documentElement.setAttribute('data-theme', preferences.theme);

        // Apply font size
        document.documentElement.style.fontSize = `${preferences.fontSize}px`;

        // Apply other preferences
        // Implementation would go here

        logger.info('Applied user preferences', { userId, preferences });
    }

    getUserMetrics(userId: string): UserMetrics | undefined {
        return this.sessionMetrics.get(userId);
    }

    getUserPreferences(userId: string): UserPreferences | undefined {
        return this.userPreferences.get(userId);
    }

    getSatisfactionScore(userId: string): number {
        return this.sessionMetrics.get(userId)?.satisfactionScore || 0;
    }

    getEngagementLevel(userId: string): number {
        return this.sessionMetrics.get(userId)?.engagementLevel || 0;
    }
} 
