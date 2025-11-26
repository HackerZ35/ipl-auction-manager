/**
 * TimerService - Manages countdown timer for auction bidding
 * Emits timer updates to state management
 * Handles timer pause and resume
 */

import { TIMER_CONFIG } from '../models/constants';

export type TimerCallback = (remainingSeconds: number) => void;
export type TimerExpirationCallback = () => void;

export class TimerService {
  private intervalId: NodeJS.Timeout | null = null;
  private remainingMs: number = 0;
  private isPaused: boolean = false;
  private onTick: TimerCallback | null = null;
  private onExpire: TimerExpirationCallback | null = null;

  /**
   * Start the countdown timer
   * 
   * @param durationSeconds - Duration in seconds
   * @param onTick - Callback invoked on each tick with remaining seconds
   * @param onExpire - Callback invoked when timer reaches zero
   */
  start(
    durationSeconds: number,
    onTick: TimerCallback,
    onExpire: TimerExpirationCallback
  ): void {
    // Clear any existing timer
    this.stop();

    // Initialize timer state
    this.remainingMs = durationSeconds * 1000;
    this.isPaused = false;
    this.onTick = onTick;
    this.onExpire = onExpire;

    // Emit initial tick
    this.onTick(Math.ceil(this.remainingMs / 1000));

    // Start interval
    this.intervalId = setInterval(() => {
      if (!this.isPaused) {
        this.tick();
      }
    }, TIMER_CONFIG.TICK_INTERVAL_MS);
  }

  /**
   * Stop the timer completely
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.remainingMs = 0;
    this.isPaused = false;
    this.onTick = null;
    this.onExpire = null;
  }

  /**
   * Pause the timer (can be resumed)
   */
  pause(): void {
    this.isPaused = true;
  }

  /**
   * Resume the timer from paused state
   */
  resume(): void {
    this.isPaused = false;
  }

  /**
   * Reset timer to a new duration
   * 
   * @param durationSeconds - New duration in seconds
   */
  reset(durationSeconds: number): void {
    this.remainingMs = durationSeconds * 1000;
    
    // Emit tick with new duration
    if (this.onTick) {
      this.onTick(Math.ceil(this.remainingMs / 1000));
    }
  }

  /**
   * Get current remaining time in seconds
   */
  getRemainingSeconds(): number {
    return Math.ceil(this.remainingMs / 1000);
  }

  /**
   * Check if timer is currently running
   */
  isRunning(): boolean {
    return this.intervalId !== null && !this.isPaused;
  }

  /**
   * Check if timer is paused
   */
  isPausedState(): boolean {
    return this.isPaused;
  }

  /**
   * Internal tick handler
   * Decrements timer and emits updates
   */
  private tick(): void {
    // Decrement by tick interval
    this.remainingMs -= TIMER_CONFIG.TICK_INTERVAL_MS;

    // Ensure we don't go negative
    if (this.remainingMs < 0) {
      this.remainingMs = 0;
    }

    const remainingSeconds = Math.ceil(this.remainingMs / 1000);

    // Emit tick callback
    if (this.onTick) {
      this.onTick(remainingSeconds);
    }

    // Check for expiration
    if (this.remainingMs <= 0) {
      // Save the callback before stopping (stop() clears it)
      const expireCallback = this.onExpire;
      this.stop();
      if (expireCallback) {
        expireCallback();
      }
    }
  }
}
