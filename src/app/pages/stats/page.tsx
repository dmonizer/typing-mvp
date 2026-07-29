import StatsDashboardClient from './StatsDashboardClient';
import { getSessions } from '@/lib/data';

export default function StatsDashboard() {
  let sessions = [];
  let error = null;

  try {
    sessions = getSessions();
  } catch (err) {
    error = 'Failed to load session data';
    console.error('Error loading sessions:', err);
  }

  return <StatsDashboardClient sessions={sessions} initialError={error} />;
}

