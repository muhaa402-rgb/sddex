import { describe, it, expect } from 'vitest';
import scooters from './data/scooters.json';

describe('Scooters data', () => {
  it('должно быть 20 самокатов', () => {
    expect(scooters.length).toBe(20);
  });

  it('каждый самокат должен иметь необходимые поля и корректный статус', () => {
    const validStatuses = ['свободен', 'забронирован', 'в поездке', 'на обслуживании'];
    
    scooters.forEach(scooter => {
      expect(scooter).toHaveProperty('id');
      expect(scooter).toHaveProperty('number');
      expect(scooter).toHaveProperty('charge');
      expect(scooter).toHaveProperty('status');
      expect(validStatuses).toContain(scooter.status);
      expect(scooter.charge).toBeGreaterThanOrEqual(0);
      expect(scooter.charge).toBeLessThanOrEqual(100);
    });
  });
});
