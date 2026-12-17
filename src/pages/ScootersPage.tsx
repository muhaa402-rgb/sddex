import React from 'react';
import { canBook } from '../domain/rental';
import type { Scooter } from '../domain/rental';

interface Props {
  scooters: Scooter[];
  hasActiveBookingOrRide: boolean;
  onBook: (scooterId: number) => void;
}

export const ScootersPage: React.FC<Props> = ({ scooters, hasActiveBookingOrRide, onBook }) => {
  return (
    <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Самокаты</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {scooters.map((scooter) => {
          const isBookable = canBook(scooter, hasActiveBookingOrRide);
          
          return (
            <div 
              key={scooter.id} 
              style={{ 
                border: '1px solid #ccc', 
                padding: '16px', 
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px'
              }}
            >
              <div>
                <div style={{ fontWeight: 'bold' }}>{scooter.number}</div>
                <div>Заряд: {scooter.charge}%</div>
                <div>Статус: {scooter.status}</div>
              </div>
              <button
                type="button"
                onClick={() => onBook(scooter.id)}
                disabled={!isBookable}
                style={{ 
                  height: '44px', 
                  padding: '0 16px',
                  cursor: isBookable ? 'pointer' : 'not-allowed'
                }}
              >
                Забронировать
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
