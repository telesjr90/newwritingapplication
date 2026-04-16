import { CircularProgress } from '@mui/material';

export const EditorLoadingIndicator: React.FC = () => {
  return (
    <div
      className="flex items-center justify-center h-full"
      data-testid="editor-loading"
    >
      <CircularProgress
        size={32}
        aria-label="Loading editor"
        role="progressbar"
      />
    </div>
  );
};

EditorLoadingIndicator.displayName = 'EditorLoadingIndicator';
