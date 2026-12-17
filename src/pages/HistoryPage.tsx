import React from 'react';
import type { HistoryEntry } from '../storage';

interface Props {
  entries: HistoryEntry[];
}

export const HistoryPage: React.FC<Props> = ({ entries }) => {
  return (
    <div style={{ padding: '16px', maxWidth: '600px', margin: '0 auto' }}>
      <h1>История поездок</h1>
      {entries.length === 0 ? (
        <p>Завершённых поездок пока нет.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {entries.map((entry) => (
            <div
              key={entry.id}
              style={{
                border: '1px solid #ccc',
                padding: '16px',
                borderRadius: '8px',
              }}
            >
              <div><strong>Дата:</strong> {entry.date}</div>
              <div><strong>Самокат:</strong> {entry.scooterNumber}</div>
              <div><strong>Длительность:</strong> {entry.durationMinutes} мин</div>
              <div><strong>Цена:</strong> {entry.priceKzt} ₸</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
