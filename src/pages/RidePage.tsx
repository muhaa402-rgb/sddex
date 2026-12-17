import React, { useState, useEffect } from 'react';
import { 
  calculatePrice, 
  calculateNewCharge, 
  isBookingExpired, 
  shouldShowWarning 
} from '../domain/rental';
import type { Scooter, RideStatus } from '../domain/rental';

interface Props {
  scooter: Scooter | null;
  rideStatus: RideStatus;
  bookedAt: number | null;
  startedAt: number | null;
  initialCharge: number | null;
  isAccelerated: boolean;
  onToggleAccelerated: (value: boolean) => void;
  onCancelBooking: () => void;
  onExpireBooking: () => void;
  onStartRide: () => void;
  onEndRide: (elapsedMinutes: number) => void;
}

export const RidePage: React.FC<Props> = ({
  scooter,
  rideStatus,
  bookedAt,
  startedAt,
  initialCharge,
  isAccelerated,
  onToggleAccelerated,
  onCancelBooking,
  onExpireBooking,
  onStartRide,
  onEndRide
}) => {
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getElapsedMinutes = (startTime: number) => {
    const diffMs = currentTime - startTime;
    const factor = isAccelerated ? 60 : 1;
    return (diffMs / 1000) * factor / 60;
  };

  useEffect(() => {
    if (rideStatus === 'забронирована' && bookedAt !== null) {
      const elapsed = getElapsedMinutes(bookedAt);
      if (isBookingExpired(elapsed)) {
        onExpireBooking();
      }
    }
  }, [currentTime, rideStatus, bookedAt, isAccelerated, onExpireBooking]);

  if (rideStatus === 'нет' || !scooter) {
    return (
      <div style={{ padding: '16px' }}>
        <h1>Моя поездка</h1>
        <p>Активной поездки или брони нет.</p>
      </div>
    );
  }

  const buttonStyle: React.CSSProperties = { height: '44px', cursor: 'pointer', padding: '0 16px' };

  return (
    <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>Моя поездка</h1>
      
      <label style={{ display: 'block', marginBottom: '16px' }}>
        <input 
          type="checkbox" 
          checked={isAccelerated} 
          onChange={(e) => onToggleAccelerated(e.target.checked)} 
        />
        Ускоренное время (1 сек = 1 мин)
      </label>

      <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
        <h2>Самокат {scooter.number}</h2>

        {rideStatus === 'забронирована' && bookedAt && (
          <div>
            <p>Статус: Забронировано</p>
            {(() => {
              const elapsed = getElapsedMinutes(bookedAt);
              const remaining = Math.max(0, 10 - elapsed);
              
              return (
                <>
                  <p>Осталось времени: {Math.ceil(remaining)} мин</p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={onStartRide} style={buttonStyle}>Начать</button>
                    <button type="button" onClick={onCancelBooking} style={buttonStyle}>Отменить бронь</button>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {rideStatus === 'в поездке' && startedAt && initialCharge !== null && (
          <div>
            <p>Статус: В поездке</p>
            {(() => {
              const elapsed = getElapsedMinutes(startedAt);
              const price = calculatePrice(elapsed, startedAt);
              const charge = calculateNewCharge(initialCharge, elapsed);
              
              return (
                <>
                  <p>Длительность: {Math.floor(elapsed)} мин</p>
                  <p>Цена: {price} ₸</p>
                  <p>Заряд: {charge}%</p>
                  {shouldShowWarning(elapsed) && (
                    <p style={{ color: 'red' }}>Внимание: поездка длится более 120 минут!</p>
                  )}
                  <button type="button" onClick={() => onEndRide(elapsed)} style={buttonStyle}>Завершить</button>
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
