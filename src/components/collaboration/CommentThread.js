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
exports.CommentThread = void 0;
const react_1 = __importStar(require("react"));
const AuthContext_1 = require("././contexts/AuthContext");
const CollaborationContext_1 = require("././contexts/CollaborationContext");
const framer_motion_1 = require("framer-motion");
const CommentThread = ({ comments, analysisId }) => {
    const { user } = (0, AuthContext_1.useAuth)();
    const { addComment, updateComment } = (0, CollaborationContext_1.useCollaboration)();
    const [newComment, setNewComment] = (0, react_1.useState)('');
    const [replyTo, setReplyTo] = (0, react_1.useState)(null);
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newComment.trim() || !user)
            return;
        addComment({
            content: newComment,
            analysisId,
            replyTo,
            reactions: {}
        });
        setNewComment('');
        setReplyTo(null);
    };
    const handleReaction = (commentId, emoji) => {
        const comment = comments.find(c => c.id === commentId);
        if (!comment || !user)
            return;
        const reactions = { ...comment.reactions };
        const userReactions = reactions[emoji] || [];
        if (userReactions.includes(user.id)) {
            reactions[emoji] = userReactions.filter(id => id !== user.id);
            if (reactions[emoji].length === 0) {
                delete reactions[emoji];
            }
        }
        else {
            reactions[emoji] = [...userReactions, user.id];
        }
        updateComment({ ...comment, reactions });
    };
    return (<div className="space-y-4">
      <framer_motion_1.AnimatePresence>
        {comments.map((comment) => (<framer_motion_1.motion.div key={comment.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-white rounded-lg shadow p-4">
            {/* Comment content */}
            <CommentContent comment={comment} onReply={() => setReplyTo(comment.id)}/>
            
            {/* Reactions */}
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(comment.reactions).map(([emoji, users]) => (<button key={emoji} onClick={() => handleReaction(comment.id, emoji)} className={`px-2 py-1 rounded-full text-sm ${user && users.includes(user.id)
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'}`}>
                  {emoji} {users.length}
                </button>))}
            </div>
          </framer_motion_1.motion.div>))}
      </framer_motion_1.AnimatePresence>

      {/* New comment form */}
      <form onSubmit={handleSubmit} className="mt-4">
        <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Add a comment..." className="w-full p-2 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500" rows={3}/>
        <div className="mt-2 flex justify-end space-x-2">
          {replyTo && (<button type="button" onClick={() => setReplyTo(null)} className="px-4 py-2 text-gray-600">
              Cancel Reply
            </button>)}
          <button type="submit" disabled={!newComment.trim()} className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50">
            {replyTo ? 'Reply' : 'Comment'}
          </button>
        </div>
      </form>
    </div>);
};
exports.CommentThread = CommentThread;
