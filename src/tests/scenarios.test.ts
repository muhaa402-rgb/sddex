import { describe, it, expect } from 'vitest';
import {
  canBook,
  calculatePrice,
  calculateNewCharge,
  getPostRideStatus,
  isBookingExpired,
  shouldShowWarning,
  transitionRide
} from '../domain/rental';
import type { Scooter } from '../domain/rental';

describe('Сценарии', () => {
  it('Сценарий 1. Запрет бронирования самоката с зарядом ниже 20%', () => {
    const scooter: Scooter = { id: 1, number: 'SC-001', charge: 19, status: 'свободен' };
    expect(canBook(scooter, false)).toBe(false);
  });

  it('Сценарий 2. Автоматическое снятие брони через 15 минут', () => {
    expect(isBookingExpired(15)).toBe(true);
    expect(transitionRide('забронирована', 'expireBooking')).toBe('отменена');
  });

  it('Сценарий 3. Расчёт цены и заряда с округлением начатой минуты', () => {
    const initialCharge = 80;
    const minutes = 2 + 1 / 60; // 2 минуты 1 секунда = 3 начатые минуты
    expect(calculatePrice(minutes)).toBe(350);
    expect(calculateNewCharge(initialCharge, minutes)).toBe(77);
  });

  it('Сценарий 4. Предупреждение после 120 минут без остановки поездки', () => {
    expect(shouldShowWarning(120.016)).toBe(true);
  });

  it('Сценарий 5. Перевод разрядившегося самоката на обслуживание после поездки', () => {
    const initialCharge = 22;
    const minutes = 3;
    const finalCharge = calculateNewCharge(initialCharge, minutes); // 19
    expect(getPostRideStatus(finalCharge)).toBe('на обслуживании');
  });
});

describe('Таблица примеров и краевых случаев', () => {
  it('Пример 1: Заряд 19% (нельзя взять)', () => {
    const scooter: Scooter = { id: 1, number: 'SC-001', charge: 19, status: 'свободен' };
    expect(canBook(scooter, false)).toBe(false);
  });

  it('Пример 2: Заряд 20%, 0 мин 1 сек (1 минута)', () => {
    const minutes = 1 / 60;
    expect(calculatePrice(minutes)).toBe(250);
    expect(calculateNewCharge(20, minutes)).toBe(19);
    expect(getPostRideStatus(19)).toBe('на обслуживании');
  });

  it('Пример 3: Заряд 80%, 2 мин 0 сек (2 минуты)', () => {
    const minutes = 2;
    expect(calculatePrice(minutes)).toBe(300);
    expect(calculateNewCharge(80, minutes)).toBe(78);
    expect(getPostRideStatus(78)).toBe('свободен');
  });

  it('Пример 4: Заряд 80%, 2 мин 1 сек (3 минуты)', () => {
    const minutes = 2 + 1 / 60;
    expect(calculatePrice(minutes)).toBe(350);
    expect(calculateNewCharge(80, minutes)).toBe(77);
    expect(getPostRideStatus(77)).toBe('свободен');
  });

  it('Пример 5: Заряд 100%, 120 мин 0 сек (120 минут)', () => {
    const minutes = 120;
    expect(calculatePrice(minutes)).toBe(6200);
    expect(calculateNewCharge(100, minutes)).toBe(0);
    expect(shouldShowWarning(minutes)).toBe(false);
    expect(getPostRideStatus(0)).toBe('на обслуживании');
  });

  it('Пример 6: Заряд 100%, 120 мин 1 сек (121 минута)', () => {
    const minutes = 121;
    expect(calculatePrice(minutes)).toBe(6250);
    expect(calculateNewCharge(100, minutes)).toBe(0);
    expect(shouldShowWarning(minutes)).toBe(true);
    expect(getPostRideStatus(0)).toBe('на обслуживании');
  });
});

describe('Запрещённые переходы жизненного цикла поездки', () => {
  it('Нельзя завершить поездку, если она не начата', () => {
    expect(() => transitionRide('нет', 'endRide')).toThrow();
  });

  it('Нельзя начать поездку, если она не забронирована', () => {
    expect(() => transitionRide('нет', 'startRide')).toThrow();
  });

  it('Нельзя отменить бронь, если она уже завершена', () => {
    expect(() => transitionRide('завершена', 'cancelBooking')).toThrow();
  });
});
