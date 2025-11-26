/**
 * Unit tests for auction slice
 */

// Mock AsyncStorage before any imports
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    setItem: jest.fn(),
    getItem: jest.fn(),
    multiRemove: jest.fn(),
  },
}));

import auctionReducer, {
  initializeAuction,
  presentNextPlayer,
  placeBid,
  useRTMCard,
  finalizePlayerSale,
  decrementTimer,
  handleTimerExpiration,
  completeAuction,
  resetAuction,
  selectUserTeam,
  selectNextBidAmount,
  selectCanUserBid,
} from './auctionSlice';
import { AuctionState, AuctionPhase, Player, PlayerRole } from '../../models/types';
import { SQUAD_RULES } from '../../models/constants';

describe('auctionSlice', () => {
  const mockPlayer: Player = {
    id: 'player-1',
    name: 'Test Player',
    rating: 85,
    role: PlayerRole.Batsman,
    nationality: 'India',
    basePrice: 20,
    isOverseas: false,
    age: 25,
  };

  const mockPlayerPool: Player[] = [
    mockPlayer,
    {
      id: 'player-2',
      name: 'Test Player 2',
      rating: 80,
      role: PlayerRole.Bowler,
      nationality: 'Australia',
      basePrice: 30,
      isOverseas: true,
      age: 28,
    },
  ];

  describe('initializeAuction', () => {
    it('should initialize auction with 9 teams', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: null,
        currentBid: 0,
        currentBidder: null,
        biddingTimerSeconds: 0,
        playerPool: [],
        soldPlayers: [],
        auctionPhase: AuctionPhase.NotStarted,
      };

      const state = auctionReducer(
        initialState,
        initializeAuction({ playerPool: mockPlayerPool })
      );

      expect(state.teams).toHaveLength(9);
      expect(state.teams.filter((t) => t.isUserControlled)).toHaveLength(1);
      expect(state.teams.filter((t) => !t.isUserControlled)).toHaveLength(8);
    });

    it('should initialize all teams with correct purse', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: null,
        currentBid: 0,
        currentBidder: null,
        biddingTimerSeconds: 0,
        playerPool: [],
        soldPlayers: [],
        auctionPhase: AuctionPhase.NotStarted,
      };

      const state = auctionReducer(
        initialState,
        initializeAuction({ playerPool: mockPlayerPool })
      );

      state.teams.forEach((team) => {
        expect(team.purse).toBe(SQUAD_RULES.INITIAL_PURSE);
        expect(team.rtmCardsRemaining).toBe(SQUAD_RULES.INITIAL_RTM_CARDS);
        expect(team.squad).toEqual([]);
      });
    });

    it('should assign unique strategy profiles to AI teams', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: null,
        currentBid: 0,
        currentBidder: null,
        biddingTimerSeconds: 0,
        playerPool: [],
        soldPlayers: [],
        auctionPhase: AuctionPhase.NotStarted,
      };

      const state = auctionReducer(
        initialState,
        initializeAuction({ playerPool: mockPlayerPool })
      );

      const aiTeams = state.teams.filter((t) => !t.isUserControlled);
      const strategies = aiTeams.map((t) => t.strategyProfile);
      const uniqueStrategies = new Set(strategies);

      expect(uniqueStrategies.size).toBe(8);
    });
  });

  describe('presentNextPlayer', () => {
    it('should present next player from pool', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: null,
        currentBid: 0,
        currentBidder: null,
        biddingTimerSeconds: 0,
        playerPool: mockPlayerPool,
        soldPlayers: [],
        auctionPhase: AuctionPhase.NotStarted,
      };

      const state = auctionReducer(initialState, presentNextPlayer());

      expect(state.currentPlayer).toEqual(mockPlayer);
      expect(state.currentBid).toBe(mockPlayer.basePrice);
      expect(state.biddingTimerSeconds).toBe(10);
      expect(state.auctionPhase).toBe(AuctionPhase.PlayerBidding);
      expect(state.playerPool).toHaveLength(1);
    });

    it('should complete auction when no players remain', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: null,
        currentBid: 0,
        currentBidder: null,
        biddingTimerSeconds: 0,
        playerPool: [],
        soldPlayers: [],
        auctionPhase: AuctionPhase.InProgress,
      };

      const state = auctionReducer(initialState, presentNextPlayer());

      expect(state.auctionPhase).toBe(AuctionPhase.Completed);
    });
  });

  describe('placeBid', () => {
    it('should update current bid and bidder', () => {
      const state = auctionReducer(
        undefined,
        initializeAuction({ playerPool: mockPlayerPool })
      );
      const stateWithPlayer = auctionReducer(state, presentNextPlayer());

      const userTeam = stateWithPlayer.teams.find((t) => t.isUserControlled);
      expect(userTeam).toBeDefined();

      const nextBid = stateWithPlayer.currentBid + 5; // First slab increment

      const newState = auctionReducer(
        stateWithPlayer,
        placeBid({ teamId: userTeam!.id, amount: nextBid })
      );

      expect(newState.currentBid).toBe(nextBid);
      expect(newState.currentBidder).toBe(userTeam!.id);
      expect(newState.biddingTimerSeconds).toBe(10);
    });
  });

  describe('decrementTimer', () => {
    it('should decrement timer by 1', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: mockPlayer,
        currentBid: 20,
        currentBidder: null,
        biddingTimerSeconds: 10,
        playerPool: [],
        soldPlayers: [],
        auctionPhase: AuctionPhase.PlayerBidding,
      };

      const state = auctionReducer(initialState, decrementTimer());

      expect(state.biddingTimerSeconds).toBe(9);
    });

    it('should not go below 0', () => {
      const initialState: AuctionState = {
        teams: [],
        currentPlayer: mockPlayer,
        currentBid: 20,
        currentBidder: null,
        biddingTimerSeconds: 0,
        playerPool: [],
        soldPlayers: [],
        auctionPhase: AuctionPhase.PlayerBidding,
      };

      const state = auctionReducer(initialState, decrementTimer());

      expect(state.biddingTimerSeconds).toBe(0);
    });
  });

  describe('resetAuction', () => {
    it('should reset to initial state', () => {
      const state = auctionReducer(
        undefined,
        initializeAuction({ playerPool: mockPlayerPool })
      );

      const resetState = auctionReducer(state, resetAuction());

      expect(resetState.teams).toEqual([]);
      expect(resetState.currentPlayer).toBeNull();
      expect(resetState.auctionPhase).toBe(AuctionPhase.NotStarted);
    });
  });

  describe('selectors', () => {
    it('selectUserTeam should return user-controlled team', () => {
      const state = auctionReducer(
        undefined,
        initializeAuction({ playerPool: mockPlayerPool })
      );

      const rootState = { auction: state, league: { teams: [], fixtures: [], standings: [] } };
      const userTeam = selectUserTeam(rootState);

      expect(userTeam).toBeDefined();
      expect(userTeam?.isUserControlled).toBe(true);
    });

    it('selectNextBidAmount should calculate correct increment', () => {
      const state = auctionReducer(
        undefined,
        initializeAuction({ playerPool: mockPlayerPool })
      );
      const stateWithPlayer = auctionReducer(state, presentNextPlayer());

      const rootState = { auction: stateWithPlayer, league: { teams: [], fixtures: [], standings: [] } };
      const nextBid = selectNextBidAmount(rootState);

      // Base price is 20, first slab increment is 5
      expect(nextBid).toBe(25);
    });
  });
});
