import scootersData from './data/scooters.json';
import type { Scooter, RideStatus } from './domain/rental';

export interface HistoryEntry {
  id: string;
  date: string;
  scooterNumber: string;
  durationMinutes: number;
  priceKzt: number;
  finishedAt?: number;
}

export interface AppState {
  client: { name: string; phone: string } | null;
  scooters: Scooter[];
  currentRide: {
    scooterId: number | null;
    status: RideStatus;
    bookedAt: number | null;
    startedAt: number | null;
    initialCharge: number | null;
  };
  history: HistoryEntry[];
  isAccelerated: boolean;
}

const STORAGE_KEY = 'scooter_app_state';

export const loadState = (): AppState => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Ошибка при чтении состояния", e);
    }
  }
  
  // Безопасная инициализация при первом запуске
  return {
    client: null,
    scooters: scootersData as Scooter[],
    currentRide: { 
      scooterId: null, 
      status: 'нет', 
      bookedAt: null, 
      startedAt: null, 
      initialCharge: null 
    },
    history: [],
    isAccelerated: false,
  };
};

export const saveState = (state: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
