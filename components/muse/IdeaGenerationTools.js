"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const firebaseConfig_1 = require("../../firebaseConfig");
const IdeaGenerationTools = () => {
    const [idea, setIdea] = (0, react_1.useState)('');
    const [tags, setTags] = (0, react_1.useState)([]);
    const [newTag, setNewTag] = (0, react_1.useState)('');
    const [ideasList, setIdeasList] = (0, react_1.useState)([]);
    const [filterTag, setFilterTag] = (0, react_1.useState)('');
    const [newComment, setNewComment] = (0, react_1.useState)('');
    const [currentUser, setCurrentUser] = (0, react_1.useState)('User1'); // Simulate a user
    (0, react_1.useEffect)(() => {
        const ideasRef = firebaseConfig_1.database.ref('ideas');
        ideasRef.on('value', (snapshot) => {
            const ideasData = snapshot.val();
            const ideasArray = ideasData ? Object.values(ideasData) : [];
            setIdeasList(ideasArray);
        });
        return () => ideasRef.off(); // Cleanup listener on unmount
    }, []);
    const handleInputChange = (event) => {
        setIdea(event.target.value);
    };
    const handleTagChange = (event) => {
        setNewTag(event.target.value);
    };
    const handleFilterChange = (event) => {
        setFilterTag(event.target.value);
    };
    const handleCommentChange = (event) => {
        setNewComment(event.target.value);
    };
    const handleAddTag = () => {
        if (newTag.trim() && !tags.includes(newTag)) {
            setTags([...tags, newTag]);
            setNewTag('');
        }
    };
    const handleAddIdea = () => {
        if (idea.trim()) {
            const newIdea = {
                id: Date.now().toString(),
                text: idea,
                tags,
                versions: [{ text: idea, tags }],
                comments: []
            };
            firebaseConfig_1.database.ref('ideas').push(newIdea); // Push new idea to Firebase
            setIdea('');
            setTags([]);
        }
    };
    const handleAddComment = (id) => {
        const ideaToComment = ideasList.find(item => item.id === id);
        if (ideaToComment && newComment.trim()) {
            const updatedComments = [...ideaToComment.comments, { user: currentUser, text: newComment }];
            firebaseConfig_1.database.ref(`ideas/${id}`).set({ ...ideaToComment, comments: updatedComments }); // Update Firebase with new comment
            setNewComment('');
        }
    };
    const filteredIdeas = ideasList.filter(item => item.tags.some(tag => tag.toLowerCase().includes(filterTag.toLowerCase())));
    return (<div className="idea-generation-tools">
      <h2>Idea Generation Tools</h2>
      <input type="text" value={idea} onChange={handleInputChange} placeholder="Enter your idea..."/>
      <input type="text" value={newTag} onChange={handleTagChange} placeholder="Add a tag..."/>
      <button onClick={handleAddTag}>Add Tag</button>
      <button onClick={handleAddIdea}>Add Idea</button>
      <input type="text" value={filterTag} onChange={handleFilterChange} placeholder="Filter by tag..."/>
      <ul>
        {filteredIdeas.map((item, index) => (<li key={index}>
            {item.text} <span>{item.tags.join(', ')}</span>
            <div>
              <h4>Comments</h4>
              {item.comments.map((comment, commentIndex) => (<p key={commentIndex}><strong>{comment.user}:</strong> {comment.text}</p>))}
              <input type="text" value={newComment} onChange={handleCommentChange} placeholder="Add a comment..."/>
              <button onClick={() => handleAddComment(item.id)}>Add Comment</button>
            </div>
          </li>))}
      </ul>
    </div>);
};
exports.default = IdeaGenerationTools;
