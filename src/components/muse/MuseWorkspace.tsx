import React from 'react';
import IdeaGenerationTools from '@/components/muse/IdeaGenerationTools';
import BrainstormingCanvas from '@/components/muse/BrainstormingCanvas';
import InspirationalResources from '@/components/muse/InspirationalResources';
import Auth from '@/components/muse/Auth';
import CharacterArcEditor from '@/components/muse/CharacterArcEditor';
import CollaborativeWorkspace from '@/components/muse/CollaborativeWorkspace';
import StoryOutlineBuilder from '@/components/muse/StoryOutlineBuilder';
import TimelineBuilder from '@/components/muse/TimelineBuilder';
import CharacterRelationshipBuilder from '@/components/muse/CharacterRelationshipBuilder';
import LayeredNarrativeBuilder from '@/components/muse/LayeredNarrativeBuilder';
import CustomNarrativeFrameworkBuilder from '@/components/muse/CustomNarrativeFrameworkBuilder';

const MuseWorkspace: React.FC = () => {
  return (
    <div>
      <h1>The Muse Workspace</h1>
      <Auth />
      <CharacterArcEditor />
      <CollaborativeWorkspace />
      <StoryOutlineBuilder />
      <TimelineBuilder />
      <CharacterRelationshipBuilder />
      <LayeredNarrativeBuilder />
      <CustomNarrativeFrameworkBuilder />
      <IdeaGenerationTools />
      <BrainstormingCanvas />
      <InspirationalResources />
    </div>
  );
};

export default MuseWorkspace; 