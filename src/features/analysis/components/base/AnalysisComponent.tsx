import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { performStandardAnalysis } from '@/features/analysis/components/base/features/analysisSlice';
import { AppDispatch, RootState } from 'store';
import { Button } from '@/features/analysis/components/base/design-system/Button';
import { Card } from '@/features/analysis/components/base/design-system/Card';
import { Skeleton } from '@/design-system/atoms/Skeleton/Skeleton';
import { Snackbar } from '@/features/analysis/components/base/design-system/Snackbar';

interface AnalysisComponentProps {
  onAnalysisComplete?: (data: any) => void;
}

const AnalysisComponent: React.FC<AnalysisComponentProps> = ({
  onAnalysisComplete,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.analysis
  );
  const [showError, setShowError] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
    try {
      const request = {
        file,
        options: {
          // Add any analysis options here
        },
      };

      const result = await dispatch(performStandardAnalysis(request));
      onAnalysisComplete?.(result);
    } catch (err) {
      setShowError(true);
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card aria-label="Text Analysis Component">
      <div className="p-4 space-y-4">
        {loading ? (
          <div aria-busy="true" role="status">
            <Skeleton className="h-8 w-full mb-4" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : error ? (
          <Snackbar
            open={showError}
            onClose={() => setShowError(false)}
            severity="error"
            message={error}
            autoHideDuration={6000}
          />
        ) : data ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Analysis Results</h2>
            <pre className="bg-gray-50 p-4 rounded-md overflow-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        ) : null}

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) {
              handleFileUpload(file);
            }
          }}
          aria-label="Upload file for analysis"
        />

        <Button
          onClick={handleFileSelect}
          variant="contained"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? 'Analyzing...' : 'Upload File for Analysis'}
        </Button>
      </div>
    </Card>
  );
};

export default AnalysisComponent;

