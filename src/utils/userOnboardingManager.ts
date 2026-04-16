import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';
import { UserExperienceManager } from '@/utils/userExperienceManager';
import { ErrorHandler } from '@/utils/errorHandler';

interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    component: string;
    action: string;
    completionCriteria: Array<{
        type: string;
        value: any;
    }>;
    helpContent?: {
        tips: string[];
        examples: string[];
        videoUrl?: string;
    };
    nextSteps: string[];
}

interface UserProgress {
    userId: string;
    completedSteps: Set<string>;
    currentStep?: string;
    skillLevel: 'beginner' | 'intermediate' | 'advanced';
    interests: Set<string>;
    learningPath: string[];
    lastActivity: number;
    achievements: Array<{
        id: string;
        timestamp: number;
    }>;
}

interface Achievement {
    id: string;
    title: string;
    description: string;
    criteria: Array<{
        type: string;
        value: any;
    }>;
    reward?: {
        type: string;
        value: any;
    };
}

export class UserOnboardingManager {
    private static instance: UserOnboardingManager;
    private readonly userExperience: UserExperienceManager;
    private readonly errorHandler: ErrorHandler;
    private readonly onboardingSteps: Map<string, OnboardingStep> = new Map();
    private readonly userProgress: Map<string, UserProgress> = new Map();
    private readonly achievements: Map<string, Achievement> = new Map();
    private readonly learningPaths: Map<string, string[]> = new Map();

    private constructor() {
        this.userExperience = UserExperienceManager.getInstance();
        this.errorHandler = ErrorHandler.getInstance();
        this.initializeOnboardingSteps();
        this.initializeAchievements();
        this.initializeLearningPaths();
    }

    static getInstance(): UserOnboardingManager {
        if (!UserOnboardingManager.instance) {
            UserOnboardingManager.instance = new UserOnboardingManager();
        }
        return UserOnboardingManager.instance;
    }

    private initializeOnboardingSteps(): void {
        // Welcome and Introduction
        this.onboardingSteps.set('welcome', {
            id: 'welcome',
            title: 'Welcome to AI Writing Assistant',
            description: 'Let\'s get started with your writing journey!',
            component: 'welcome',
            action: 'view_intro',
            completionCriteria: [
                { type: 'view_duration', value: 30 }
            ],
            helpContent: {
                tips: [
                    'Take a moment to familiarize yourself with the interface',
                    'You can always access help by clicking the "?" icon'
                ],
                examples: [],
                videoUrl: 'intro.mp4'
            },
            nextSteps: ['profile_setup']
        });

        // Profile Setup
        this.onboardingSteps.set('profile_setup', {
            id: 'profile_setup',
            title: 'Personalize Your Experience',
            description: 'Tell us about your writing preferences',
            component: 'profile',
            action: 'setup_profile',
            completionCriteria: [
                { type: 'profile_completion', value: 0.8 }
            ],
            helpContent: {
                tips: [
                    'Choose your preferred writing genre',
                    'Set your writing goals',
                    'Customize your interface'
                ],
                examples: [
                    'Example profile settings for fiction writers',
                    'Example profile settings for technical writers'
                ]
            },
            nextSteps: ['first_analysis']
        });

        // First Analysis
        this.onboardingSteps.set('first_analysis', {
            id: 'first_analysis',
            title: 'Your First Text Analysis',
            description: 'Let\'s analyze your first piece of writing',
            component: 'analysis',
            action: 'analyze_text',
            completionCriteria: [
                { type: 'text_length', value: 100 },
                { type: 'analysis_complete', value: true }
            ],
            helpContent: {
                tips: [
                    'Start with a short paragraph',
                    'Try different analysis features',
                    'Review the suggestions provided'
                ],
                examples: [
                    'Sample text analysis',
                    'Understanding analysis results'
                ],
                videoUrl: 'analysis_demo.mp4'
            },
            nextSteps: ['theme_exploration']
        });

        // Theme Exploration
        this.onboardingSteps.set('theme_exploration', {
            id: 'theme_exploration',
            title: 'Exploring Themes',
            description: 'Discover and develop themes in your writing',
            component: 'themes',
            action: 'explore_themes',
            completionCriteria: [
                { type: 'themes_identified', value: 2 },
                { type: 'theme_details_viewed', value: true }
            ],
            helpContent: {
                tips: [
                    'Look for recurring patterns',
                    'Consider emotional undertones',
                    'Connect related themes'
                ],
                examples: [
                    'Theme analysis example',
                    'Theme development guide'
                ]
            },
            nextSteps: ['character_analysis']
        });

        // Character Analysis
        this.onboardingSteps.set('character_analysis', {
            id: 'character_analysis',
            title: 'Character Development',
            description: 'Analyze and enhance your characters',
            component: 'characters',
            action: 'analyze_characters',
            completionCriteria: [
                { type: 'characters_analyzed', value: 1 },
                { type: 'character_details_added', value: true }
            ],
            helpContent: {
                tips: [
                    'Define character motivations',
                    'Track character relationships',
                    'Develop character arcs'
                ],
                examples: [
                    'Character profile example',
                    'Character development guide'
                ],
                videoUrl: 'character_demo.mp4'
            },
            nextSteps: ['advanced_features']
        });
    }

    private initializeAchievements(): void {
        this.achievements.set('first_analysis', {
            id: 'first_analysis',
            title: 'First Analysis Complete',
            description: 'Completed your first text analysis',
            criteria: [
                { type: 'analysis_complete', value: 1 }
            ],
            reward: {
                type: 'feature_unlock',
                value: 'advanced_analysis'
            }
        });

        this.achievements.set('theme_master', {
            id: 'theme_master',
            title: 'Theme Master',
            description: 'Identified and developed multiple themes',
            criteria: [
                { type: 'themes_identified', value: 5 },
                { type: 'theme_connections', value: 3 }
            ],
            reward: {
                type: 'feature_unlock',
                value: 'theme_suggestions'
            }
        });

        this.achievements.set('character_expert', {
            id: 'character_expert',
            title: 'Character Development Expert',
            description: 'Created detailed character profiles',
            criteria: [
                { type: 'characters_created', value: 3 },
                { type: 'character_relationships', value: 2 }
            ],
            reward: {
                type: 'feature_unlock',
                value: 'character_insights'
            }
        });
    }

    private initializeLearningPaths(): void {
        // Fiction Writing Path
        this.learningPaths.set('fiction', [
            'welcome',
            'profile_setup',
            'first_analysis',
            'character_analysis',
            'theme_exploration',
            'advanced_features'
        ]);

        // Technical Writing Path
        this.learningPaths.set('technical', [
            'welcome',
            'profile_setup',
            'first_analysis',
            'structure_analysis',
            'clarity_check',
            'advanced_features'
        ]);

        // Academic Writing Path
        this.learningPaths.set('academic', [
            'welcome',
            'profile_setup',
            'first_analysis',
            'research_integration',
            'citation_analysis',
            'advanced_features'
        ]);
    }

    startOnboarding(userId: string, preferences: any): void {
        const measurementId = 'onboarding-start';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Initialize user progress
            const userProgress: UserProgress = {
                userId,
                completedSteps: new Set(),
                skillLevel: this.determineSkillLevel(preferences),
                interests: new Set(preferences.interests || []),
                learningPath: this.selectLearningPath(preferences),
                lastActivity: Date.now(),
                achievements: []
            };

            // Set initial step
            userProgress.currentStep = userProgress.learningPath[0];

            this.userProgress.set(userId, userProgress);

            // Track onboarding start
            this.userExperience.trackUserAction(userId, {
                type: 'onboarding_start',
                successful: true,
                context: {
                    skillLevel: userProgress.skillLevel,
                    interests: Array.from(userProgress.interests),
                    learningPath: userProgress.learningPath
                }
            });

            logger.info('Started user onboarding', {
                userId,
                skillLevel: userProgress.skillLevel,
                learningPath: userProgress.learningPath
            });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'UserOnboardingManager',
                operation: 'startOnboarding',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private determineSkillLevel(preferences: any): 'beginner' | 'intermediate' | 'advanced' {
        const writingExperience = preferences.writingExperience || 0;
        const toolFamiliarity = preferences.toolFamiliarity || 0;
        const averageScore = (writingExperience + toolFamiliarity) / 2;

        if (averageScore < 0.3) {return 'beginner';}
        if (averageScore < 0.7) {return 'intermediate';}
        return 'advanced';
    }

    private selectLearningPath(preferences: any): string[] {
        const writingType = preferences.writingType || 'fiction';
        return this.learningPaths.get(writingType) || this.learningPaths.get('fiction')!;
    }

    updateProgress(
        userId: string,
        stepId: string,
        action: string,
        data: any
    ): void {
        const measurementId = 'progress-update';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const progress = this.userProgress.get(userId);
            if (!progress) {return;}

            const step = this.onboardingSteps.get(stepId);
            if (!step) {return;}

            // Check completion criteria
            if (this.checkCompletionCriteria(step, action, data)) {
                progress.completedSteps.add(stepId);
                
                // Update current step to next in learning path
                const currentIndex = progress.learningPath.indexOf(stepId);
                if (currentIndex >= 0 && currentIndex < progress.learningPath.length - 1) {
                    progress.currentStep = progress.learningPath[currentIndex + 1];
                }

                // Check for achievements
                this.checkAchievements(userId, progress);

                // Track completion
                this.userExperience.trackUserAction(userId, {
                    type: 'step_complete',
                    successful: true,
                    context: {
                        stepId,
                        nextStep: progress.currentStep
                    }
                });
            }

            progress.lastActivity = Date.now();
            this.userProgress.set(userId, progress);

            logger.info('Updated user progress', {
                userId,
                stepId,
                completed: progress.completedSteps.size,
                currentStep: progress.currentStep
            });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'UserOnboardingManager',
                operation: 'updateProgress',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private checkCompletionCriteria(
        step: OnboardingStep,
        action: string,
        data: any
    ): boolean {
        return step.completionCriteria.every(criterion => {
            const value = data[criterion.type];
            switch (typeof criterion.value) {
                case 'number':
                    return value >= criterion.value;
                case 'boolean':
                    return value === criterion.value;
                default:
                    return value === criterion.value;
            }
        });
    }

    private checkAchievements(userId: string, progress: UserProgress): void {
        for (const [id, achievement] of this.achievements) {
            if (!progress.achievements.some(a => a.id === id)) {
                const earned = achievement.criteria.every(criterion => {
                    const value = this.getProgressValue(progress, criterion.type);
                    return value >= criterion.value;
                });

                if (earned) {
                    progress.achievements.push({
                        id,
                        timestamp: Date.now()
                    });

                    // Apply achievement reward
                    if (achievement.reward) {
                        this.applyAchievementReward(userId, achievement.reward);
                    }

                    // Track achievement
                    this.userExperience.trackUserAction(userId, {
                        type: 'achievement_earned',
                        successful: true,
                        context: {
                            achievementId: id,
                            reward: achievement.reward
                        }
                    });

                    logger.info('Achievement earned', {
                        userId,
                        achievementId: id,
                        reward: achievement.reward
                    });
                }
            }
        }
    }

    private getProgressValue(progress: UserProgress, metricType: string): number {
        switch (metricType) {
            case 'analysis_complete':
                return progress.completedSteps.has('first_analysis') ? 1 : 0;
            case 'themes_identified':
                // Implementation would go here
                return 0;
            case 'theme_connections':
                // Implementation would go here
                return 0;
            case 'characters_created':
                // Implementation would go here
                return 0;
            case 'character_relationships':
                // Implementation would go here
                return 0;
            default:
                return 0;
        }
    }

    private applyAchievementReward(
        userId: string,
        reward: { type: string; value: any }
    ): void {
        switch (reward.type) {
            case 'feature_unlock':
                // Implementation would go here
                logger.info('Feature unlocked', { userId, feature: reward.value });
                break;
            default:
                logger.warn('Unknown reward type', { type: reward.type });
        }
    }

    suggestNextAction(userId: string): OnboardingStep | undefined {
        const progress = this.userProgress.get(userId);
        if (!progress || !progress.currentStep) {return undefined;}

        return this.onboardingSteps.get(progress.currentStep);
    }

    getProgress(userId: string): UserProgress | undefined {
        return this.userProgress.get(userId);
    }

    getCompletionRate(userId: string): number {
        const progress = this.userProgress.get(userId);
        if (!progress || !progress.learningPath.length) {return 0;}

        return progress.completedSteps.size / progress.learningPath.length;
    }

    getAchievements(userId: string): Achievement[] {
        const progress = this.userProgress.get(userId);
        if (!progress) {return [];}

        return progress.achievements.map(earned => 
            this.achievements.get(earned.id)!
        );
    }
} 
