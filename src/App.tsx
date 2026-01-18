import { MapView } from './components/MapView';
import { ExportButton } from './components/ExportButton';
import { Toolbar } from './components/Toolbar';

function App() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gray-100">
      <MapView />
      <Toolbar />
      <ExportButton />
    </div>
  );
}

export default App;
