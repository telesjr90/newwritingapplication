import React, { useState } from 'react';
import { RecoilRoot } from 'recoil';
import AppLayout from './components/layout/AppLayout';
import { AnalysisPage } from './components/pages/AnalysisPage';
import ChaptersPage from './components/pages/ChaptersPage';
import { CharactersPage } from './components/pages/CharactersPage';
import { DashboardPage } from './components/pages/DashboardPage';
import EditorPage from './components/pages/EditorPage';
import ExportPage from './components/pages/ExportPage';
import HelpPage from './components/pages/HelpPage';
import { LocationsPage } from './components/pages/LocationsPage';
import { PlotOutlinePage } from './components/pages/PlotOutlinePage';
import SearchPage from './components/pages/SearchPage';
import { TimelinePage } from './components/pages/TimelinePage';
import { ThemeProvider } from './contexts/ThemeContext';

export type Page =
  | 'dashboard'
  | 'editor'
  | 'chapters'
  | 'plot-outline'
  | 'characters'
  | 'locations'
  | 'timeline'
  | 'analysis'
  | 'search'
  | 'export'
  | 'help';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [projectTitle, setProjectTitle] = useState<string>('');
  const [editorValue, setEditorValue] = useState<string>('');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'editor':
        return <EditorPage value={editorValue} onChange={setEditorValue} />;
      case 'chapters':
        return <ChaptersPage />;
      case 'plot-outline':
        return <PlotOutlinePage />;
      case 'characters':
        return <CharactersPage />;
      case 'locations':
        return <LocationsPage />;
      case 'timeline':
        return <TimelinePage />;
      case 'analysis':
        return <AnalysisPage />;
      case 'search':
        return <SearchPage />;
      case 'export':
        return <ExportPage />;
      case 'help':
        return <HelpPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <RecoilRoot>
      <ThemeProvider>
        <AppLayout
          activePage={activePage}
          onPageChange={setActivePage}
          projectTitle={projectTitle}
          onProjectChange={setProjectTitle}
        >
          {renderPage()}
        </AppLayout>
      </ThemeProvider>
    </RecoilRoot>
  );
};

export default App;
