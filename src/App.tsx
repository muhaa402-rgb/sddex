import { useState, useEffect } from 'react';
import { loadState, saveState } from './storage';
import type { AppState } from './storage';
import { ClientOnboarding } from './components/ClientOnboarding';
import { ScootersPage } from './pages/ScootersPage';
import { RidePage } from './pages/RidePage';
import { HistoryPage } from './pages/HistoryPage';
import { 
  canBook, 
  calculatePrice, 
  calculateNewCharge, 
  getPostRideStatus, 
  transitionRide 
} from './domain/rental';

function App() {
  const [state, setState] = useState<AppState>(loadState());
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (newPath: string) => {
    window.history.pushState(null, '', newPath);
    setPath(newPath);
  };

  const onBook = (scooterId: number) => {
    const scooter = state.scooters.find(s => s.id === scooterId);
    if (!scooter || !canBook(scooter, state.currentRide.status !== 'нет')) return;

    const newState: AppState = { 
      ...state,
      currentRide: {
        scooterId,
        status: transitionRide(state.currentRide.status, 'book'),
        bookedAt: Date.now(),
        startedAt: null,
        initialCharge: scooter.charge
      },
      scooters: state.scooters.map(s => s.id === scooterId ? { ...s, status: 'забронирован' } : s)
    };
    
    saveState(newState);
    setState(newState);
    navigate('/ride');
  };

  const onCancelBooking = () => {
    const { scooterId } = state.currentRide;
    if (scooterId === null) return;

    const newState: AppState = { 
      ...state,
      currentRide: { scooterId: null, status: 'нет', bookedAt: null, startedAt: null, initialCharge: null },
      scooters: state.scooters.map(s => s.id === scooterId ? { ...s, status: 'свободен' } : s)
    };
    
    saveState(newState);
    setState(newState);
  };

  const onExpireBooking = () => {
    const { scooterId } = state.currentRide;
    if (scooterId === null) return;

    const newState: AppState = { 
      ...state,
      currentRide: { scooterId: null, status: 'нет', bookedAt: null, startedAt: null, initialCharge: null },
      scooters: state.scooters.map(s => s.id === scooterId ? { ...s, status: 'свободен' } : s)
    };
    
    saveState(newState);
    setState(newState);
  };

  const onStartRide = () => {
    const { scooterId } = state.currentRide;
    if (scooterId === null) return;

    const newState: AppState = { 
      ...state,
      currentRide: { 
        ...state.currentRide,
        status: transitionRide(state.currentRide.status, 'startRide'),
        startedAt: Date.now()
      },
      scooters: state.scooters.map(s => s.id === scooterId ? { ...s, status: 'в поездке' } : s)
    };
    
    saveState(newState);
    setState(newState);
  };

  const onEndRide = (elapsedMinutes: number) => {
    const { scooterId, initialCharge, startedAt } = state.currentRide;
    if (scooterId === null || initialCharge === null || startedAt === null) return;

    const price = calculatePrice(elapsedMinutes, startedAt);
    const finalCharge = calculateNewCharge(initialCharge, elapsedMinutes);
    const newStatus = getPostRideStatus(finalCharge);

    const newState: AppState = { 
      ...state,
      currentRide: { scooterId: null, status: 'нет', bookedAt: null, startedAt: null, initialCharge: null },
      scooters: state.scooters.map(s => s.id === scooterId ? { ...s, status: newStatus, charge: finalCharge } : s),
      history: [{
        id: Date.now().toString(),
        date: new Date().toLocaleString('ru-RU'),
        scooterNumber: state.scooters.find(s => s.id === scooterId)!.number,
        durationMinutes: Math.max(0, Math.ceil(elapsedMinutes)),
        priceKzt: price,
        finishedAt: Date.now()
      }, ...state.history]
    };
    
    saveState(newState);
    setState(newState);
    navigate('/history');
  };

  const onToggleAccelerated = (value: boolean) => {
    const newState: AppState = { ...state, isAccelerated: value };
    saveState(newState);
    setState(newState);
  };

  if (!state.client) {
    return <ClientOnboarding onComplete={() => setState(loadState())} />;
  }

  return (
    <>
      <nav style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', padding: '10px' }}>
        <button type="button" style={{ height: '44px' }} onClick={() => navigate('/')}>Самокаты</button>
        <button type="button" style={{ height: '44px' }} onClick={() => navigate('/ride')}>Моя поездка</button>
        <button type="button" style={{ height: '44px' }} onClick={() => navigate('/history')}>История</button>
      </nav>

      <main>
        {path === '/ride' ? (
          <RidePage 
            scooter={state.scooters.find(s => s.id === state.currentRide.scooterId) || null}
            rideStatus={state.currentRide.status}
            bookedAt={state.currentRide.bookedAt}
            startedAt={state.currentRide.startedAt}
            initialCharge={state.currentRide.initialCharge}
            isAccelerated={state.isAccelerated}
            onToggleAccelerated={onToggleAccelerated}
            onCancelBooking={onCancelBooking}
            onExpireBooking={onExpireBooking}
            onStartRide={onStartRide}
            onEndRide={onEndRide}
          />
        ) : path === '/history' ? (
          <HistoryPage entries={state.history} />
        ) : (
          <ScootersPage 
            scooters={state.scooters} 
            hasActiveBookingOrRide={state.currentRide.status !== 'нет'} 
            onBook={onBook} 
          />
        )}
      </main>
    </>
  );
}

export default App;
