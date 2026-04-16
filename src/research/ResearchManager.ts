import { EventEmitter } from 'events';

export interface ResearchConfig {
  collaboration: {
    maxParticipants: number;
    roles: string[];
    accessLevels: string[];
  };
  standards: {
    required: string[];
    recommended: string[];
    compliance: Record<string, boolean>;
  };
  documentation: {
    format: string;
    templates: string[];
    reviewProcess: string[];
  };
}

export interface ResearchProject {
  id: string;
  title: string;
  description: string;
  status: 'proposed' | 'active' | 'completed' | 'archived';
  participants: Array<{
    id: string;
    role: string;
    accessLevel: string;
  }>;
  timeline: {
    startDate: Date;
    endDate?: Date;
    milestones: Array<{
      title: string;
      dueDate: Date;
      completed: boolean;
    }>;
  };
  deliverables: Array<{
    title: string;
    type: string;
    status: string;
    dueDate: Date;
  }>;
  metadata: Record<string, any>;
}

export interface ResearchPublication {
  id: string;
  projectId: string;
  title: string;
  authors: string[];
  abstract: string;
  keywords: string[];
  status: 'draft' | 'review' | 'published';
  publishedDate?: Date;
  citations: Array<{
    text: string;
    doi?: string;
  }>;
  attachments: Array<{
    name: string;
    type: string;
    url: string;
  }>;
}

export interface StandardCompliance {
  standardId: string;
  name: string;
  status: 'compliant' | 'non-compliant' | 'partial';
  requirements: Array<{
    id: string;
    description: string;
    status: 'met' | 'not-met' | 'partial';
    evidence?: string;
  }>;
  lastChecked: Date;
}

export class ResearchManager extends EventEmitter {
  private static instance: ResearchManager;
  private config: ResearchConfig;
  private projects: Map<string, ResearchProject> = new Map();
  private publications: Map<string, ResearchPublication> = new Map();
  private standards: Map<string, StandardCompliance> = new Map();

  private constructor(config: ResearchConfig) {
    super();
    this.config = config;
  }

  public static getInstance(config?: ResearchConfig): ResearchManager {
    if (!ResearchManager.instance && config) {
      ResearchManager.instance = new ResearchManager(config);
    }
    return ResearchManager.instance;
  }

  public async createProject(
    title: string,
    description: string,
    participants: Array<{
      id: string;
      role: string;
      accessLevel: string;
    }>
  ): Promise<string> {
    try {
      // Validate participants
      this.validateParticipants(participants);

      const projectId = `project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const project: ResearchProject = {
        id: projectId,
        title,
        description,
        status: 'proposed',
        participants,
        timeline: {
          startDate: new Date(),
          milestones: []
        },
        deliverables: [],
        metadata: {}
      };

      this.projects.set(projectId, project);
      this.emit('projectCreated', { projectId, project });
      return projectId;
    } catch (error) {
      this.emit('error', {
        type: 'projectCreation',
        error
      });
      throw error;
    }
  }

  public async updateProjectStatus(
    projectId: string,
    status: ResearchProject['status']
  ): Promise<void> {
    try {
      const project = this.projects.get(projectId);
      if (!project) {
        throw new Error(`Project ${projectId} not found`);
      }

      project.status = status;
      if (status === 'completed') {
        project.timeline.endDate = new Date();
      }

      this.projects.set(projectId, project);
      this.emit('projectStatusUpdated', { projectId, status });
    } catch (error) {
      this.emit('error', {
        type: 'projectStatusUpdate',
        projectId,
        error
      });
      throw error;
    }
  }

  public async addPublication(
    projectId: string,
    publication: Omit<ResearchPublication, 'id' | 'projectId'>
  ): Promise<string> {
    try {
      const project = this.projects.get(projectId);
      if (!project) {
        throw new Error(`Project ${projectId} not found`);
      }

      const publicationId = `pub-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newPublication: ResearchPublication = {
        id: publicationId,
        projectId,
        ...publication
      };

      this.publications.set(publicationId, newPublication);
      this.emit('publicationAdded', { projectId, publicationId, publication: newPublication });
      return publicationId;
    } catch (error) {
      this.emit('error', {
        type: 'publicationCreation',
        projectId,
        error
      });
      throw error;
    }
  }

  public async updatePublicationStatus(
    publicationId: string,
    status: ResearchPublication['status']
  ): Promise<void> {
    try {
      const publication = this.publications.get(publicationId);
      if (!publication) {
        throw new Error(`Publication ${publicationId} not found`);
      }

      publication.status = status;
      if (status === 'published') {
        publication.publishedDate = new Date();
      }

      this.publications.set(publicationId, publication);
      this.emit('publicationStatusUpdated', { publicationId, status });
    } catch (error) {
      this.emit('error', {
        type: 'publicationStatusUpdate',
        publicationId,
        error
      });
      throw error;
    }
  }

  public async checkStandardCompliance(
    projectId: string,
    standardId: string
  ): Promise<StandardCompliance> {
    try {
      const project = this.projects.get(projectId);
      if (!project) {
        throw new Error(`Project ${projectId} not found`);
      }

      // Simulated compliance check
      const compliance = await this.performComplianceCheck(project, standardId);
      this.standards.set(`${projectId}-${standardId}`, compliance);

      this.emit('complianceChecked', {
        projectId,
        standardId,
        status: compliance.status
      });

      return compliance;
    } catch (error) {
      this.emit('error', {
        type: 'complianceCheck',
        projectId,
        standardId,
        error
      });
      throw error;
    }
  }

  private validateParticipants(participants: ResearchProject['participants']): void {
    if (participants.length > this.config.collaboration.maxParticipants) {
      throw new Error(`Maximum number of participants (${this.config.collaboration.maxParticipants}) exceeded`);
    }

    for (const participant of participants) {
      if (!this.config.collaboration.roles.includes(participant.role)) {
        throw new Error(`Invalid role: ${participant.role}`);
      }
      if (!this.config.collaboration.accessLevels.includes(participant.accessLevel)) {
        throw new Error(`Invalid access level: ${participant.accessLevel}`);
      }
    }
  }

  private async performComplianceCheck(
    project: ResearchProject,
    standardId: string
  ): Promise<StandardCompliance> {
    // Placeholder for actual compliance check implementation
    return {
      standardId,
      name: `Standard ${standardId}`,
      status: 'compliant',
      requirements: [
        {
          id: 'req1',
          description: 'Requirement 1',
          status: 'met'
        }
      ],
      lastChecked: new Date()
    };
  }

  public getProject(projectId: string): ResearchProject | undefined {
    return this.projects.get(projectId);
  }

  public getPublication(publicationId: string): ResearchPublication | undefined {
    return this.publications.get(publicationId);
  }

  public getProjectPublications(projectId: string): ResearchPublication[] {
    return Array.from(this.publications.values())
      .filter(pub => pub.projectId === projectId);
  }

  public updateConfig(newConfig: Partial<ResearchConfig>): void {
    this.config = {
      ...this.config,
      ...newConfig
    };
    this.emit('configUpdated', this.config);
  }

  public getConfig(): ResearchConfig {
    return { ...this.config };
  }

  public generateProjectReport(projectId: string): string {
    const project = this.projects.get(projectId);
    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }

    const publications = this.getProjectPublications(projectId);
    const report = {
      project: {
        id: project.id,
        title: project.title,
        status: project.status,
        timeline: project.timeline,
        participants: project.participants.length
      },
      publications: publications.map(pub => ({
        id: pub.id,
        title: pub.title,
        status: pub.status,
        publishedDate: pub.publishedDate
      })),
      deliverables: project.deliverables,
      generatedAt: new Date()
    };

    return JSON.stringify(report, null, 2);
  }
} 