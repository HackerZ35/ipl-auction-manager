/**
 * Unit tests for constants
 * Requirements: 1.1, 2.1, 4.1-4.4
 */

import { SQUAD_RULES, BID_SLABS, TIMER_CONFIG } from './constants';

describe('Constants', () => {
  describe('SQUAD_RULES', () => {
    it('should have correct minimum players (18)', () => {
      expect(SQUAD_RULES.MIN_PLAYERS).toBe(18);
    });

    it('should have correct maximum players (25)', () => {
      expect(SQUAD_RULES.MAX_PLAYERS).toBe(25);
    });

    it('should have correct maximum overseas players (8)', () => {
      expect(SQUAD_RULES.MAX_OVERSEAS).toBe(8);
    });

    it('should have correct initial purse (10000 Lakhs = ₹100 Crore)', () => {
      expect(SQUAD_RULES.INITIAL_PURSE).toBe(10000);
    });

    it('should have correct initial RTM cards (3)', () => {
      expect(SQUAD_RULES.INITIAL_RTM_CARDS).toBe(3);
    });
  });

  describe('BID_SLABS', () => {
    it('should have exactly 4 bid slabs', () => {
      expect(BID_SLABS).toHaveLength(4);
    });

    it('should have correct first slab (₹0 - ₹1 Cr: ₹5L increments)', () => {
      expect(BID_SLABS[0]).toEqual({
        minBid: 0,
        maxBid: 100,
        increment: 5,
      });
    });

    it('should have correct second slab (₹1 - ₹2 Cr: ₹10L increments)', () => {
      expect(BID_SLABS[1]).toEqual({
        minBid: 100,
        maxBid: 200,
        increment: 10,
      });
    });

    it('should have correct third slab (₹2 - ₹5 Cr: ₹20L increments)', () => {
      expect(BID_SLABS[2]).toEqual({
        minBid: 200,
        maxBid: 500,
        increment: 20,
      });
    });

    it('should have correct fourth slab (₹5 Cr+: ₹25L increments)', () => {
      expect(BID_SLABS[3]).toEqual({
        minBid: 500,
        maxBid: Infinity,
        increment: 25,
      });
    });

    it('should have continuous coverage with no gaps', () => {
      for (let i = 0; i < BID_SLABS.length - 1; i++) {
        expect(BID_SLABS[i].maxBid).toBe(BID_SLABS[i + 1].minBid);
      }
    });

    it('should have increasing increments', () => {
      for (let i = 0; i < BID_SLABS.length - 1; i++) {
        expect(BID_SLABS[i + 1].increment).toBeGreaterThan(
          BID_SLABS[i].increment,
        );
      }
    });
  });

  describe('TIMER_CONFIG', () => {
    it('should have correct bidding duration (10 seconds)', () => {
      expect(TIMER_CONFIG.BIDDING_DURATION_SECONDS).toBe(10);
    });

    it('should have correct tick interval (100ms)', () => {
      expect(TIMER_CONFIG.TICK_INTERVAL_MS).toBe(100);
    });
  });
});
