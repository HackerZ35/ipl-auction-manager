# Design Document

## Overview

IPL Auction Manager is a mobile-first sports strategy game built with React Native and TypeScript. The architecture follows a clean separation between game logic, state management, and UI presentation. The core auction engine operates independently of the UI layer, enabling testability and potential future expansion to multiplayer modes. The design emphasizes immutable state transitions, deterministic game logic, and a reactive UI that responds to state changes in real-time.

## Architecture

### High-Level Architecture

The application follows a layered architecture pattern:

1. **Presentation Layer** (React Native Components)
   - Mobile-optimized UI components
   - Touch-friendly interaction handlers
   - Real-time visual feedback
   - Screen navigation and routing

2. **Application Layer** (Game Controllers)
   - Auction orchestration
   - User input validation
   - AI decision coordination
   - Timer management

3. **Domain Layer** (Core Game Logic)
   - Bidding rules engine
   - Squad validation
   - Financial calculations
   - League simulation

4. **Data Layer** (State Management & Persistence)
   - Redux/Zustand for state management
   - AsyncStorage for persistence
   - Immutable state updates

### Technology Stack

- **Framework**: React Native with TypeScript
- **State Management**: Redux Toolkit or Zustand
- **Navigation**: React Navigation
- **Persistence**: AsyncStorage
- **Testing**: Jest for unit tests, fast-check for property-based testing
- **UI Components**: React Native Paper or custom components
- **Build Tools**: Metro bundler, TypeScript compiler

## Components and Interfaces

### Core Domain Models

```typescript
// Player representation
interface Player {
  id: string;
  name: string;
  rating: number; // 70-100
  role: PlayerRole;
  nationality: string;
  basePrice: number; // in Lakhs
  isOverseas: boolean;
}

enum PlayerRole {
  Batsman = 'BATSMAN',
  Bowler = 'BOWLER',
  AllRounder = 'ALL_ROUNDER',
  WicketKeeper = 'WICKET_KEEPER'
}

// Team representation
interface Team {
  id: string;
  name: string;
  purse: number; // in Lakhs (10000 = ₹100 Crore)
  squad: Player[];
  rtmCardsRemaining: number;
  isUserControlled: boolean;
  strategyProfile?: AIStrategyProfile;
}

// AI strategy types
enum AIStrategyProfile {
  Aggressive = 'AGGRESSIVE',      // Bids high early, values star players
  Conservative = 'CONSERVATIVE',  // Spreads budget evenly, avoids overpaying
  Balanced = 'BALANCED',          // Mix of both strategies
  YouthFocused = 'YOUTH_FOCUSED', // Prefers younger/emerging players
  StarHunter = 'STAR_HUNTER',     // Focuses budget on few high-rated players
  ValueSeeker = 'VALUE_SEEKER',   // Looks for undervalued players
  AllRounderFocus = 'ALL_ROUNDER_FOCUS', // Prioritizes all-rounders
  BowlingStrength = 'BOWLING_STRENGTH'   // Builds strong bowling attack
}

// Auction state
interface AuctionState {
  teams: Team[];
  currentPlayer: Player | null;
  currentBid: number;
  currentBidder: string | null; // team id
  biddingTimerSeconds: number;
  playerPool: Player[];
  soldPlayers: SoldPlayer[];
  auctionPhase: AuctionPhase;
}

enum AuctionPhase {
  NotStarted = 'NOT_STARTED',
  InProgress = 'IN_PROGRESS',
  PlayerBidding = 'PLAYER_BIDDING',
  PlayerSold = 'PLAYER_SOLD',
  PlayerUnsold = 'PLAYER_UNSOLD',
  Completed = 'COMPLETED'
}

interface SoldPlayer {
  player: Player;
  team: string; // team id
  finalPrice: number;
  wasRTM: boolean;
}

// League season
interface LeagueSeason {
  teams: Team[];
  fixtures: Match[];
  standings: TeamStanding[];
}

interface Match {
  id: string;
  homeTeam: string; // team id
  awayTeam: string; // team id
  winner: string | null; // team id or null for tie
  completed: boolean;
}

interface TeamStanding {
  teamId: string;
  wins: number;
  losses: number;
  points: number;
}
```

### Bidding Engine

```typescript
interface BiddingEngine {
  // Calculate required increment based on current bid
  calculateBidIncrement(currentBid: number): number;
  
  // Validate if a bid is legal
  validateBid(team: Team, bidAmount: number, currentBid: number): BidValidation;
  
  // Process a bid placement
  placeBid(teamId: string, amount: number): AuctionState;
  
  // Handle RTM card usage
  useRTMCard(teamId: string): AuctionState;
  
  // Finalize player sale when timer expires
  finalizePlayerSale(): AuctionState;
}

interface BidValidation {
  isValid: boolean;
  reason?: string;
  requiredIncrement?: number;
}
```

### AI Decision System

```typescript
interface AIDecisionEngine {
  // Determine if AI should bid on current player
  shouldBid(team: Team, player: Player, currentBid: number): boolean;
  
  // Calculate hidden valuation for a player
  calculatePlayerValuation(team: Team, player: Player): number;
  
  // Decide whether to use RTM card
  shouldUseRTM(team: Team, player: Player, finalBid: number): boolean;
  
  // Get next bid amount from AI
  getNextBid(team: Team, currentBid: number): number;
}
```

### Squad Validator

```typescript
interface SquadValidator {
  // Check if squad meets minimum requirements
  meetsMinimumRequirements(squad: Player[]): boolean;
  
  // Check if squad can add another player
  canAddPlayer(squad: Player[], player: Player): SquadValidation;
  
  // Check if team has enough purse for minimum squad
  hasMinimumBudget(purse: number, currentSquadSize: number): boolean;
}

interface SquadValidation {
  canAdd: boolean;
  reason?: string;
  violatedRule?: 'MAX_SQUAD_SIZE' | 'MAX_OVERSEAS' | 'INSUFFICIENT_PURSE';
}
```

### League Simulator

```typescript
interface LeagueSimulator {
  // Generate 14-game fixture schedule
  generateFixtures(teams: Team[]): Match[];
  
  // Simulate a single match
  simulateMatch(homeTeam: Team, awayTeam: Team): Match;
  
  // Calculate team strength based on squad ratings
  calculateTeamStrength(team: Team): number;
  
  // Generate final standings
  generateStandings(matches: Match[]): TeamStanding[];
}
```

## Data Models

### Bid Slab Configuration

The four-slab incremental bidding system:

```typescript
const BID_SLABS = [
  { minBid: 0, maxBid: 100, increment: 5 },        // ₹0 - ₹1 Cr: ₹5L increments
  { minBid: 100, maxBid: 200, increment: 10 },     // ₹1 - ₹2 Cr: ₹10L increments
  { minBid: 200, maxBid: 500, increment: 20 },     // ₹2 - ₹5 Cr: ₹20L increments
  { minBid: 500, maxBid: Infinity, increment: 25 } // ₹5 Cr+: ₹25L increments
] as const;
```

### Squad Constraints

```typescript
const SQUAD_RULES = {
  MIN_PLAYERS: 18,
  MAX_PLAYERS: 25,
  MAX_OVERSEAS: 8,
  INITIAL_PURSE: 10000, // ₹100 Crore in Lakhs
  INITIAL_RTM_CARDS: 3
} as const;
```

### Timer Configuration

```typescript
const TIMER_CONFIG = {
  BIDDING_DURATION_SECONDS: 10,
  TICK_INTERVAL_MS: 100 // Update UI every 100ms for smooth countdown
} as const;
```

## Correct
ness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Auction initialization purse equality
*For any* auction initialization, all 9 teams should start with exactly 10000 Lakhs (₹100 Crore) in their purse.
**Validates: Requirements 1.1**

### Property 2: Purse calculation correctness
*For any* team and any sequence of successful bids (including RTM usage), the team's purse should equal the initial purse (10000 Lakhs) minus the sum of all bid amounts paid by that team.
**Validates: Requirements 1.2, 5.5**

### Property 3: Squad validation comprehensiveness
*For any* squad, validation should simultaneously check that: (1) size is between 18-25 players, (2) overseas players ≤ 8, and (3) all three constraints are evaluated together.
**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 4: Minimum budget enforcement
*For any* team with remaining purse P and current squad size S, if P / (18 - S) is less than the minimum viable bid amount, then high-value bids should be prevented.
**Validates: Requirements 2.5**

### Property 5: Bid slab increment calculation
*For any* current bid amount B, the required increment should be: 5 Lakhs if B < 100, 10 Lakhs if 100 ≤ B < 200, 20 Lakhs if 200 ≤ B < 500, or 25 Lakhs if B ≥ 500.
**Validates: Requirements 4.1, 4.2, 4.3, 4.4**

### Property 6: Bid validation rules
*For any* bid attempt, the bid should be rejected if: (1) the increment doesn't match the current slab rules, OR (2) the team's purse is less than the bid amount.
**Validates: Requirements 3.4, 3.5, 4.5**

### Property 7: Timer reset on bid
*For any* valid bid placement, the bidding timer should reset to exactly 10 seconds.
**Validates: Requirements 3.3**

### Property 8: Auction resolution correctness
*For any* auction state where the bidding timer reaches zero with at least one bid placed, the player should be awarded to the team with the highest bid amount.
**Validates: Requirements 3.2**

### Property 9: RTM card mechanics
*For any* team using an RTM card on a player with current highest bid B, the team should: (1) acquire the player, (2) have their purse reduced by B, (3) have their RTM card count decreased by 1, and (4) only succeed if RTM cards remaining > 0.
**Validates: Requirements 5.2, 5.3, 5.4**

### Property 10: AI strategy profile uniqueness
*For any* auction initialization, all 8 AI teams should have strategy profiles assigned, and no two AI teams should have the same strategy profile.
**Validates: Requirements 6.1**

### Property 11: AI valuation bounds
*For any* player with rating R (70-100) and any AI team, the calculated hidden valuation should be a positive number that correlates with R (higher ratings produce higher valuations on average).
**Validates: Requirements 7.1**

### Property 12: AI bidding ceiling
*For any* AI team with hidden valuation V for a player, that AI team should not place any bid above V.
**Validates: Requirements 7.3**

### Property 13: AI valuation variation
*For any* player and two AI teams with different strategy profiles, the hidden valuations calculated for that player should differ by at least some minimum threshold, demonstrating strategy influence.
**Validates: Requirements 7.4**

### Property 14: League fixture generation
*For any* league season initialization with 9 teams, exactly 14 matches should be scheduled for the user team, and the total number of matches should allow each team to play 14 games.
**Validates: Requirements 8.2**

### Property 15: Match outcome determinism
*For any* two teams with squad strengths S1 and S2 where S1 > S2, simulating the match multiple times should result in team 1 winning more frequently than team 2 (probabilistic correctness).
**Validates: Requirements 8.3**

### Property 16: Standings calculation correctness
*For any* set of completed matches, the standings should rank teams by total wins (descending), and each team's win count should equal the number of matches where that team was the winner.
**Validates: Requirements 8.4**

### Property 17: State persistence round-trip
*For any* auction state or league season state, saving the state and then immediately loading it should produce an equivalent state with all critical fields preserved (teams, purses, squads, current player, timer, RTM cards, match results).
**Validates: Requirements 12.1, 12.2, 12.3, 12.4**

### Property 18: Loaded state validation
*For any* state loaded from persistence, validation should be performed before allowing gameplay to resume, and corrupted or invalid states should be rejected.
**Validates: Requirements 12.5**

## Error Handling

### Bid Validation Errors

- **Insufficient Purse**: Display remaining purse and required amount
- **Invalid Increment**: Show current bid, attempted bid, and correct increment
- **Squad Constraints Violated**: Explain which constraint (max players, max overseas) was violated
- **Timer Expired**: Prevent bid and show "Too late" message

### AI Decision Errors

- **Valuation Calculation Failure**: Use fallback valuation based on base price
- **Strategy Profile Missing**: Default to BALANCED strategy
- **Invalid AI Bid**: Skip AI's turn and log error for debugging

### Persistence Errors

- **Save Failure**: Retry up to 3 times, then notify user
- **Load Failure**: Offer to start new auction or retry load
- **Corrupted Data**: Validate schema and reject invalid states
- **Storage Full**: Clear old save data and retry

### League Simulation Errors

- **Invalid Squad**: Prevent league start and show squad requirements
- **Fixture Generation Failure**: Regenerate fixtures with different seed
- **Match Simulation Error**: Use default outcome (draw) and log error

## Testing Strategy

### Unit Testing

The application will use **Jest** as the primary unit testing framework. Unit tests will focus on:

- **Bidding Engine**: Test specific bid slab calculations, validation logic for edge cases (e.g., exactly ₹1 Crore, ₹5 Crore boundaries)
- **Squad Validator**: Test boundary conditions (17, 18, 25, 26 players; 7, 8, 9 overseas players)
- **Financial Calculations**: Test purse deductions, RTM card costs, minimum budget warnings
- **State Transitions**: Test auction phase transitions (NotStarted → InProgress → PlayerBidding → PlayerSold → Completed)
- **Timer Logic**: Test timer initialization, reset, and expiration
- **League Simulator**: Test fixture generation for 9 teams, standings calculation with various win/loss scenarios

Unit tests complement property-based tests by verifying specific examples and edge cases, while property tests verify universal correctness across all inputs.

### Property-Based Testing

The application will use **fast-check** as the property-based testing library for TypeScript. Property-based tests will verify universal properties across randomly generated inputs.

**Configuration**:
- Each property-based test MUST run a minimum of 100 iterations
- Each property-based test MUST be tagged with a comment referencing the design document property
- Tag format: `// Feature: ipl-auction-manager, Property {number}: {property_text}`
- Each correctness property MUST be implemented by a SINGLE property-based test

**Property Test Coverage**:

1. **Property 1 Test**: Generate random auction initializations and verify all teams start with 10000 Lakhs
2. **Property 2 Test**: Generate random bid sequences and verify purse calculations
3. **Property 3 Test**: Generate random squads and verify all validation rules are checked
4. **Property 5 Test**: Generate random bid amounts and verify correct increment calculation
5. **Property 6 Test**: Generate random invalid bids and verify rejection with correct reasons
6. **Property 7 Test**: Generate random valid bids and verify timer resets to 10
7. **Property 8 Test**: Generate random auction states with expired timers and verify correct winner
8. **Property 9 Test**: Generate random RTM scenarios and verify all four RTM mechanics
9. **Property 10 Test**: Generate random auction initializations and verify AI strategy uniqueness
10. **Property 11 Test**: Generate random players and verify AI valuations correlate with ratings
11. **Property 12 Test**: Generate random auction scenarios and verify AI never bids above valuation
12. **Property 13 Test**: Generate random players and verify different strategies produce different valuations
13. **Property 14 Test**: Generate random league initializations and verify fixture counts
14. **Property 15 Test**: Generate random team matchups and verify stronger teams win more often
15. **Property 16 Test**: Generate random match results and verify standings calculation
16. **Property 17 Test**: Generate random game states and verify save/load round-trip
17. **Property 18 Test**: Generate random corrupted states and verify validation rejects them

**Smart Generators**:

Property-based tests will use custom generators that produce valid game states:

```typescript
// Generate valid players with ratings 70-100
const playerGenerator = fc.record({
  id: fc.uuid(),
  name: fc.string(),
  rating: fc.integer({ min: 70, max: 100 }),
  role: fc.constantFrom(...Object.values(PlayerRole)),
  nationality: fc.string(),
  basePrice: fc.integer({ min: 20, max: 200 }),
  isOverseas: fc.boolean()
});

// Generate valid teams with constraints
const teamGenerator = fc.record({
  id: fc.uuid(),
  name: fc.string(),
  purse: fc.integer({ min: 0, max: 10000 }),
  squad: fc.array(playerGenerator, { minLength: 0, maxLength: 25 }),
  rtmCardsRemaining: fc.integer({ min: 0, max: 3 }),
  isUserControlled: fc.boolean(),
  strategyProfile: fc.option(fc.constantFrom(...Object.values(AIStrategyProfile)))
});

// Generate valid bid amounts that respect slab rules
const validBidGenerator = (currentBid: number) => {
  const increment = calculateBidIncrement(currentBid);
  return fc.constant(currentBid + increment);
};
```

### Integration Testing

Integration tests will verify:

- **Auction Flow**: Complete auction from start to finish with user and AI interactions
- **State Management**: Redux/Zustand state updates trigger correct UI re-renders
- **Persistence**: Save and load operations work correctly with AsyncStorage
- **Navigation**: Screen transitions work correctly with React Navigation
- **Timer Integration**: Timer countdown triggers correct state updates and UI changes

### Manual Testing Checklist

- Touch interactions work smoothly on various mobile devices (iOS and Android)
- Bidding feels responsive with no lag during 10-second countdown
- AI opponents exhibit varied and believable bidding behavior
- League simulation produces reasonable outcomes
- App handles interruptions (phone calls, backgrounding) gracefully

## Performance Considerations

### Optimization Strategies

1. **Memoization**: Use React.memo and useMemo for expensive calculations (team strength, standings)
2. **Lazy Loading**: Load player data in chunks rather than all at once
3. **Debouncing**: Debounce rapid bid button presses to prevent duplicate bids
4. **Virtual Lists**: Use FlatList for rendering large player pools efficiently
5. **State Normalization**: Store entities by ID to avoid deep nesting and improve update performance

### Performance Targets

- **Bid Processing**: < 100ms from button press to state update
- **Timer Updates**: Smooth 60fps countdown animation
- **AI Decision**: < 500ms for AI to evaluate and place bid
- **League Simulation**: < 2s to simulate all 14 matches
- **App Launch**: < 3s from tap to playable state
- **State Persistence**: < 500ms to save or load game state

## Security Considerations

### Data Integrity

- Validate all user inputs before processing
- Prevent client-side manipulation of purse, squad, or RTM cards
- Use TypeScript strict mode to catch type errors at compile time
- Implement schema validation for persisted state

### Future Multiplayer Considerations

While the current version is single-player, the architecture should support future multiplayer:

- Separate game logic from UI to enable server-side validation
- Use deterministic random number generation for reproducible simulations
- Design state updates as pure functions to enable event sourcing
- Keep AI logic modular to potentially replace with real players

## Accessibility

### Mobile Accessibility Features

- **Touch Targets**: Minimum 44x44pt touch targets for all interactive elements
- **Color Contrast**: WCAG AA compliant contrast ratios for text and UI elements
- **Screen Reader Support**: Proper labels for all interactive elements
- **Haptic Feedback**: Vibration feedback for important actions (bid placed, player sold)
- **Font Scaling**: Support system font size preferences
- **Reduced Motion**: Respect system reduced motion settings for animations

## Future Enhancements

### Potential Features

1. **Player History**: Track player performance across multiple seasons
2. **Custom Leagues**: Allow users to create custom player pools and rules
3. **Multiplayer Mode**: Real-time auctions with multiple human players
4. **Advanced Analytics**: Detailed statistics on bidding patterns and team performance
5. **Tournament Mode**: Multiple seasons with promotion/relegation
6. **Social Features**: Share squads and results with friends
7. **In-App Purchases**: Additional player packs or cosmetic customizations

### Technical Debt Considerations

- Monitor bundle size and optimize if it exceeds 10MB
- Refactor AI decision logic if it becomes too complex
- Consider migrating to a more robust state management solution if Redux/Zustand becomes limiting
- Evaluate performance on older devices and optimize if necessary
