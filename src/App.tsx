import { AppProvider } from './store';
import { Dashboard } from './screens/Dashboard';

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}