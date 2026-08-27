import { useEffect, useState } from 'react';
import Landing from './pages/Landing';
import Experiment from './pages/Experiment';
import Profile from './pages/Profile';
import Mission from './pages/Mission';

export default function App() {
  const [route, setRoute] = useState(window.location.hash.replace('#', '') || '/');

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.replace('#', '') || '/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (route.startsWith('/profile')) return <Profile />;
  if (route.startsWith('/mission')) return <Mission />;
  if (route.startsWith('/experiment')) return <Experiment />;
  return <Landing />;
}
