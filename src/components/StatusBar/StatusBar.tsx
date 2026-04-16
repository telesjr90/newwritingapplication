import useStatusNotifications from '@/hooks/useStatusNotifications';
import { selectEditorContent, selectIsDirty, selectIsSaving } from '@/store/editorSlice';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Save } from 'lucide-react';
import React, { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import StatusNotification from './StatusNotification';

interface WordCount {
  words: number;
  characters: number;
  lines: number;
}

interface StatusBarProps {
  currentSection?: string;
  progress?: number;
  onSectionClick?: () => void;
  className?: string;
}

const calculateWordCount = (text: string): WordCount => {
  const lines = text.split('\n').length;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const characters = text.length;
  return { words, characters, lines };
};

const StatusBar: React.FC<StatusBarProps> = ({
  currentSection,
  progress = 0,
  onSectionClick,
  className = '',
}) => {
  const content = useSelector(selectEditorContent);
  const isSaving = useSelector(selectIsSaving);
  const isDirty = useSelector(selectIsDirty);
  const { notifications, addNotification, removeNotification } = useStatusNotifications();

  // Memoized word count calculation
  const wordCount = useMemo(() => calculateWordCount(content), [content]);

  // Effect to show save status notifications
  useEffect(() => {
    if (isSaving) {
      addNotification({
        type: 'info',
        message: 'Saving changes...',
        duration: 2000,
      });
    } else if (!isDirty) {
      addNotification({
        type: 'success',
        message: 'All changes saved',
        duration: 2000,
      });
    }
  }, [isSaving, isDirty, addNotification]);

  const renderSaveStatus = () => (
    <div className="flex items-center gap-2 px-3 border-r border-gray-200 dark:border-gray-700">
      <AnimatePresence mode="wait">
        {isSaving ? (
          <motion.div
            key="saving"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center text-yellow-500"
          >
            <Clock className="w-4 h-4 mr-1" />
            <span className="text-sm">Saving...</span>
          </motion.div>
        ) : isDirty ? (
          <motion.div
            key="unsaved"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center text-blue-500"
          >
            <Save className="w-4 h-4 mr-1" />
            <span className="text-sm">Unsaved changes</span>
          </motion.div>
        ) : (
          <motion.div
            key="saved"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center text-green-500"
          >
            <Check className="w-4 h-4 mr-1" />
            <span className="text-sm">Saved</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderWordCount = () => (
    <div className="flex items-center gap-4 px-3 border-r border-gray-200 dark:border-gray-700">
      <div className="flex flex-col">
        <span className="text-xs text-gray-500 dark:text-gray-400">Words</span>
        <span className="text-sm font-medium">{wordCount.words}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-gray-500 dark:text-gray-400">Characters</span>
        <span className="text-sm font-medium">{wordCount.characters}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-gray-500 dark:text-gray-400">Lines</span>
        <span className="text-sm font-medium">{wordCount.lines}</span>
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="flex items-center gap-2 px-3">
      <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-sm text-gray-500 dark:text-gray-400">{progress}%</span>
    </div>
  );

  const renderSection = () => (
    <button
      onClick={onSectionClick}
      className="px-3 py-1 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
    >
      {currentSection || 'No section'}
    </button>
  );

  const renderNotifications = () => (
    <div className="absolute bottom-full left-0 mb-2 space-y-2 w-full max-w-sm px-4">
      <AnimatePresence mode="sync">
        {notifications.map(notification => (
          <StatusNotification
            key={notification.id}
            notification={notification}
            onDismiss={removeNotification}
          />
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="relative">
      {renderNotifications()}
      <div
        className={`flex items-center justify-between h-8 text-sm border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 ${className}`}
      >
        <div className="flex items-center flex-1">
          {renderSaveStatus()}
          {renderWordCount()}
          {renderSection()}
        </div>
        <div className="flex items-center">{renderProgress()}</div>
      </div>
    </div>
  );
};

export default StatusBar;
