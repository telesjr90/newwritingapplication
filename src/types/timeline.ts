export interface TimelineEvent {
  id: string; // Unique identifier for the event
  title: string; // Title of the event
  description: string; // Description of the event
  date: Date; // Date of the event
}

export interface StoryTimeline {
  id: string; // Unique identifier for the timeline
  title: string; // Title of the timeline
  events: TimelineEvent[]; // List of events in the timeline
} 