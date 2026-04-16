"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const IdeaGenerationTools_1 = __importDefault(require("./IdeaGenerationTools"));
const BrainstormingCanvas_1 = __importDefault(require("./BrainstormingCanvas"));
const InspirationalResources_1 = __importDefault(require("./InspirationalResources"));
const Auth_1 = __importDefault(require("./Auth"));
const CharacterArcEditor_1 = __importDefault(require("./CharacterArcEditor"));
const CollaborativeWorkspace_1 = __importDefault(require("./CollaborativeWorkspace"));
const StoryOutlineBuilder_1 = __importDefault(require("./StoryOutlineBuilder"));
const TimelineBuilder_1 = __importDefault(require("./TimelineBuilder"));
const CharacterRelationshipBuilder_1 = __importDefault(require("./CharacterRelationshipBuilder"));
const LayeredNarrativeBuilder_1 = __importDefault(require("./LayeredNarrativeBuilder"));
const CustomNarrativeFrameworkBuilder_1 = __importDefault(require("./CustomNarrativeFrameworkBuilder"));
const MuseWorkspace = () => {
    return (<div>
      <h1>The Muse Workspace</h1>
      <Auth_1.default />
      <CharacterArcEditor_1.default />
      <CollaborativeWorkspace_1.default />
      <StoryOutlineBuilder_1.default />
      <TimelineBuilder_1.default />
      <CharacterRelationshipBuilder_1.default />
      <LayeredNarrativeBuilder_1.default />
      <CustomNarrativeFrameworkBuilder_1.default />
      <IdeaGenerationTools_1.default />
      <BrainstormingCanvas_1.default />
      <InspirationalResources_1.default />
    </div>);
};
exports.default = MuseWorkspace;
