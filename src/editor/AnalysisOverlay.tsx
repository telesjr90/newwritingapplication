import { useAnalysisStore } from '@/store/analysisStore';

export const AnalysisOverlay: React.FC = () => {
  const { analysisProgress } = useAnalysisStore();

  return (
    <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-4">
        <div className="flex flex-col items-center space-y-2">
          <div className="text-sm font-medium">Analyzing Content</div>
          <div className="text-xs text-gray-500">
            {Math.round(analysisProgress)}% Complete
          </div>
        </div>
      </div>
    </div>
  );
};
