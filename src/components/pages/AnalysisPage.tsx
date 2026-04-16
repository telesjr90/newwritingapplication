import * as React from 'react';
import { DramaticaAnalysisContainer } from '../../components/DramaticaAnalysisContainer';

export const AnalysisPage: React.FC = () => {
  console.log('AnalysisPage rendering');

  React.useEffect(() => {
    console.log('AnalysisPage mounted');
    return (): void => {
      console.log('AnalysisPage unmounted');
    };
  }, []);

  return (
    <div className="analysis-page">
      <h1>Text Analysis</h1>
      <DramaticaAnalysisContainer />
    </div>
  );
};

export default AnalysisPage;
