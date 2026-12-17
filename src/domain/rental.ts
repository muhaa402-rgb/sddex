export type ScooterStatus = 'свободен' | 'забронирован' | 'в поездке' | 'на обслуживании';
export type RideStatus = 'нет' | 'забронирована' | 'в поездке' | 'завершена' | 'отменена';
export type RideEvent = 'book' | 'cancelBooking' | 'expireBooking' | 'startRide' | 'endRide';

export interface Scooter {
  id: number;
  number: string;
  charge: number;
  status: ScooterStatus;
}

/**
 * Проверка возможности бронирования
 */
export function canBook(scooter: Scooter, hasActiveBookingOrRide: boolean): boolean {
  if (hasActiveBookingOrRide) return false;
  return scooter.status === 'свободен' && scooter.charge >= 20;
}

/**
 * Получение ставки за минуту (50 или 70)
 */
export function getMinuteRate(startedAtMs: number): number {
  const hour = new Date(startedAtMs).getHours();
  return (hour >= 22 || hour < 6) ? 70 : 50;
}

/**
 * Расчёт цены поездки
 * 200 + ставка * начатые минуты
 */
export function calculatePrice(minutes: number, startedAtMs?: number): number {
  const roundedMinutes = Math.max(0, Math.ceil(minutes));
  const rate = startedAtMs ? getMinuteRate(startedAtMs) : 50;
  return 200 + rate * roundedMinutes;
}

/**
 * Расчёт остатка заряда
 * Минус 1% за начатую минуту, не ниже 0%
 */
export function calculateNewCharge(currentCharge: number, minutes: number): number {
  const roundedMinutes = Math.max(0, Math.ceil(minutes));
  return Math.max(0, currentCharge - roundedMinutes);
}

/**
 * Определение статуса после завершения поездки
 */
export function getPostRideStatus(finalCharge: number): ScooterStatus {
  return finalCharge < 20 ? 'на обслуживании' : 'свободен';
}

/**
 * Проверка истечения брони (10 минут)
 */
export function isBookingExpired(minutesSinceBooking: number): boolean {
  return minutesSinceBooking >= 10;
}

/**
 * Проверка необходимости предупреждения (после 120 минут)
 */
export function shouldShowWarning(minutesOfRide: number): boolean {
  return minutesOfRide > 120;
}

/**
 * Фильтрация истории за последние 30 дней
 */
export function filterRecentHistory<T extends { finishedAt?: number }>(entries: T[], nowMs: number = Date.now()): T[] {
  const MS_IN_30_DAYS = 30 * 24 * 60 * 60 * 1000;
  return entries.filter(e => !e.finishedAt || (nowMs - e.finishedAt <= MS_IN_30_DAYS));
}

/**
 * Таблица переходов жизненного цикла поездки
 */
export function transitionRide(current: RideStatus, event: RideEvent): RideStatus {
  if (current === 'нет' && event === 'book') return 'забронирована';
  if (current === 'забронирована' && event === 'cancelBooking') return 'отменена';
  if (current === 'забронирована' && event === 'expireBooking') return 'отменена';
  if (current === 'забронирована' && event === 'startRide') return 'в поездке';
  if (current === 'в поездке' && event === 'endRide') return 'завершена';

  throw new Error(`Недопустимый переход: ${current} -> ${event}`);
}

/**
 * Таблица переходов жизненного цикла самоката
 */
export function transition(currentStatus: ScooterStatus, action: 'book' | 'cancelBooking' | 'startRide' | 'endRide'): ScooterStatus {
  switch (action) {
    case 'book':
      if (currentStatus !== 'свободен') {
        throw new Error('Нельзя забронировать: самокат не свободен');
      }
      return 'забронирован';

    case 'cancelBooking':
      if (currentStatus !== 'забронирован') {
        throw new Error('Нельзя отменить бронь: самокат не забронирован');
      }
      return 'свободен';

    case 'startRide':
      if (currentStatus !== 'забронирован') {
        throw new Error('Нельзя начать поездку: самокат не забронирован');
      }
      return 'в поездке';

    case 'endRide':
      if (currentStatus !== 'в поездке') {
        throw new Error('Нельзя завершить поездку: самокат не в поездке');
      }
      return 'свободен';

    default:
      throw new Error('Неизвестное действие');
  }
}
