/**
 * Unit tests for TimerService
 */

import { TimerService } from './TimerService';
import { TIMER_CONFIG } from '../models/constants';

// Mock timers - use modern implementation
jest.useFakeTimers();

describe('TimerService', () => {
  let timerService: TimerService;

  beforeEach(() => {
    timerService = new TimerService();
    jest.clearAllTimers();
  });

  afterEach(() => {
    timerService.stop();
  });

  describe('Timer countdown behavior', () => {
    it('should start timer with correct duration', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Should emit initial tick immediately
      expect(onTick).toHaveBeenCalledWith(10);
      expect(timerService.getRemainingSeconds()).toBe(10);
      expect(timerService.isRunning()).toBe(true);
    });

    it('should decrement timer on each tick', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);
      onTick.mockClear(); // Clear initial tick

      // Advance by tick interval (100ms)
      jest.advanceTimersByTime(TIMER_CONFIG.TICK_INTERVAL_MS);

      // Timer should have decremented
      expect(onTick).toHaveBeenCalled();
      // After 100ms, we should still be at 10 seconds (rounds up from 9.9)
      // Need to advance more to see decrement
      jest.advanceTimersByTime(TIMER_CONFIG.TICK_INTERVAL_MS * 10); // 1 full second
      expect(timerService.getRemainingSeconds()).toBeLessThan(10);
    });

    it('should call onExpire when timer reaches zero', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(1, onTick, onExpire);

      // Run all pending timers to completion
      jest.runAllTimers();

      // Expiration callback should be called
      expect(onExpire).toHaveBeenCalled();
      expect(timerService.isRunning()).toBe(false);
    });

    it('should stop timer after expiration', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(1, onTick, onExpire);

      // Advance past expiration
      jest.advanceTimersByTime(2000);

      // Timer should be stopped
      expect(timerService.isRunning()).toBe(false);
      expect(timerService.getRemainingSeconds()).toBe(0);
    });

    it('should emit ticks at configured interval', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(5, onTick, onExpire);
      onTick.mockClear(); // Clear initial tick

      // Advance by 1 second (10 ticks at 100ms each)
      jest.advanceTimersByTime(1000);

      // Should have called onTick multiple times (approximately 10 times)
      expect(onTick.mock.calls.length).toBeGreaterThanOrEqual(9);
      expect(onTick.mock.calls.length).toBeLessThanOrEqual(11);
    });

    it('should not go below zero seconds', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(1, onTick, onExpire);

      // Advance way past expiration
      jest.advanceTimersByTime(5000);

      // Should never report negative time
      const allCalls = onTick.mock.calls.map((call) => call[0]);
      expect(allCalls.every((seconds) => seconds >= 0)).toBe(true);
    });
  });

  describe('Timer reset on bid', () => {
    it('should reset timer to full duration', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Advance timer partway
      jest.advanceTimersByTime(5000);
      expect(timerService.getRemainingSeconds()).toBeLessThan(10);

      // Reset timer
      timerService.reset(10);

      // Should be back to full duration
      expect(timerService.getRemainingSeconds()).toBe(10);
    });

    it('should emit tick callback on reset', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);
      onTick.mockClear();

      // Reset timer
      timerService.reset(10);

      // Should have emitted tick with new duration
      expect(onTick).toHaveBeenCalledWith(10);
    });

    it('should continue running after reset', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Advance timer partway
      jest.advanceTimersByTime(5000);

      // Reset timer
      timerService.reset(10);
      onTick.mockClear();

      // Advance again
      jest.advanceTimersByTime(1000);

      // Should still be ticking
      expect(onTick.mock.calls.length).toBeGreaterThan(0);
      expect(timerService.isRunning()).toBe(true);
    });

    it('should reset to different duration', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Reset to different duration
      timerService.reset(5);

      expect(timerService.getRemainingSeconds()).toBe(5);
    });
  });

  describe('Timer expiration triggers correct action', () => {
    it('should call onExpire exactly once', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(1, onTick, onExpire);

      // Advance past expiration
      jest.advanceTimersByTime(1100);

      // Should call onExpire exactly once
      expect(onExpire).toHaveBeenCalledTimes(1);
    });

    it('should stop timer before calling onExpire', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn(() => {
        // Timer should be stopped when expiration callback is called
        expect(timerService.isRunning()).toBe(false);
      });

      timerService.start(1, onTick, onExpire);
      jest.advanceTimersByTime(1100);

      expect(onExpire).toHaveBeenCalled();
    });

    it('should not call onExpire if timer is stopped early', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Stop timer before expiration
      jest.advanceTimersByTime(5000);
      timerService.stop();

      // Advance past original expiration time
      jest.advanceTimersByTime(6000);

      // Should not call onExpire
      expect(onExpire).not.toHaveBeenCalled();
    });

    it('should handle rapid start/stop cycles', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      // Start and stop multiple times
      timerService.start(10, onTick, onExpire);
      timerService.stop();
      timerService.start(10, onTick, onExpire);
      timerService.stop();
      timerService.start(10, onTick, onExpire);

      // Should be running after final start
      expect(timerService.isRunning()).toBe(true);

      // Advance and verify it works
      jest.advanceTimersByTime(1000);
      expect(timerService.getRemainingSeconds()).toBeLessThan(10);
    });
  });

  describe('Pause and resume functionality', () => {
    it('should pause timer', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);
      const remainingBefore = timerService.getRemainingSeconds();

      // Pause timer
      timerService.pause();

      // Advance time
      jest.advanceTimersByTime(2000);

      // Timer should not have changed
      expect(timerService.getRemainingSeconds()).toBe(remainingBefore);
      expect(timerService.isPausedState()).toBe(true);
    });

    it('should resume timer from paused state', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Pause timer
      timerService.pause();
      jest.advanceTimersByTime(2000);
      const remainingAfterPause = timerService.getRemainingSeconds();

      // Resume timer
      timerService.resume();
      onTick.mockClear();

      // Advance time
      jest.advanceTimersByTime(1000);

      // Timer should have continued from paused point
      expect(onTick.mock.calls.length).toBeGreaterThan(0);
      expect(timerService.getRemainingSeconds()).toBeLessThan(
        remainingAfterPause
      );
      expect(timerService.isPausedState()).toBe(false);
    });

    it('should not call onExpire while paused', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(1, onTick, onExpire);

      // Pause immediately
      timerService.pause();

      // Advance past expiration time
      jest.advanceTimersByTime(2000);

      // Should not have expired
      expect(onExpire).not.toHaveBeenCalled();
    });
  });

  describe('Stop functionality', () => {
    it('should stop timer completely', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);

      // Stop timer
      timerService.stop();

      expect(timerService.isRunning()).toBe(false);
      expect(timerService.getRemainingSeconds()).toBe(0);
    });

    it('should clear interval on stop', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(10, onTick, onExpire);
      onTick.mockClear();

      // Stop timer
      timerService.stop();

      // Advance time
      jest.advanceTimersByTime(5000);

      // Should not emit any more ticks
      expect(onTick).not.toHaveBeenCalled();
    });

    it('should handle stop when already stopped', () => {
      timerService.stop();
      timerService.stop(); // Should not throw

      expect(timerService.isRunning()).toBe(false);
    });
  });

  describe('Edge cases', () => {
    it('should handle zero duration', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(0, onTick, onExpire);

      // Should call initial tick with 0
      expect(onTick).toHaveBeenCalledWith(0);

      // Advance one tick - timer should expire on first tick
      jest.advanceTimersByTime(TIMER_CONFIG.TICK_INTERVAL_MS);

      // Should expire immediately
      expect(onExpire).toHaveBeenCalled();
    });

    it('should handle very short duration', () => {
      const onTick = jest.fn();
      const onExpire = jest.fn();

      timerService.start(0.1, onTick, onExpire);

      // Advance past duration (100ms + one tick)
      jest.advanceTimersByTime(200);

      // Should have expired
      expect(onExpire).toHaveBeenCalled();
    });

    it('should handle multiple starts without stop', () => {
      const onTick1 = jest.fn();
      const onExpire1 = jest.fn();
      const onTick2 = jest.fn();
      const onExpire2 = jest.fn();

      timerService.start(10, onTick1, onExpire1);
      timerService.start(5, onTick2, onExpire2);

      // First timer should be cleared, only second should run
      jest.advanceTimersByTime(5100);

      expect(onExpire1).not.toHaveBeenCalled();
      expect(onExpire2).toHaveBeenCalled();
    });
  });
});
