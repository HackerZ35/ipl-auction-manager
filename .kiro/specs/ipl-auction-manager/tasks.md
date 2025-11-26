# Implementation Plan

- [x] 1. Initialize React Native project with TypeScript





  - Set up React Native project using TypeScript template
  - Configure TypeScript with strict mode enabled
  - Install and configure ESLint and Prettier
  - Set up project folder structure (src/models, src/services, src/components, src/screens, src/utils)
  - Install core dependencies: React Navigation, Redux Toolkit/Zustand, AsyncStorage
  - _Requirements: 9.1, 9.3_

- [x] 2. Implement core domain models and types





  - Create TypeScript interfaces for Player, Team, AuctionState, LeagueSeason, Match, TeamStanding
  - Define enums for PlayerRole, AIStrategyProfile, AuctionPhase
  - Create constants for SQUAD_RULES, BID_SLABS, TIMER_CONFIG
  - Implement type guards and validation utilities
  - _Requirements: 1.1, 2.1, 4.1-4.4_

- [x] 2.1 Write unit tests for domain models


  - Test type guards validate correct and incorrect data
  - Test constant values match specifications
  - _Requirements: 1.1, 2.1, 4.1-4.4_

- [x] 3. Implement bidding engine core logic





  - [x] 3.1 Create BiddingEngine class with calculateBidIncrement method


    - Implement four-slab increment calculation logic
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 3.2 Write property test for bid increment calculation


    - **Property 5: Bid slab increment calculation**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4**

  - [x] 3.3 Implement validateBid method

    - Check bid increment matches current slab
    - Verify team has sufficient purse
    - Return validation result with error reasons
    - _Requirements: 3.4, 3.5, 4.5_

  - [x] 3.4 Write property test for bid validation


    - **Property 6: Bid validation rules**
    - **Validates: Requirements 3.4, 3.5, 4.5**

  - [x] 3.5 Implement placeBid method

    - Update auction state with new bid
    - Reset bidding timer to 10 seconds
    - Update current bidder
    - _Requirements: 3.3, 3.4, 3.5_

  - [x] 3.6 Write property test for timer reset


    - **Property 7: Timer reset on bid**
    - **Validates: Requirements 3.3**

  - [x] 3.7 Implement finalizePlayerSale method

    - Award player to highest bidder
    - Deduct bid amount from team purse
    - Add player to team squad
    - Move to next player
    - _Requirements: 3.2_

  - [x] 3.8 Write property test for auction resolution


    - **Property 8: Auction resolution correctness**
    - **Validates: Requirements 3.2**

  - [x] 3.9 Write unit tests for bidding engine edge cases


    - Test exact slab boundaries (₹1 Cr, ₹2 Cr, ₹5 Cr)
    - Test insufficient purse scenarios
    - Test timer expiration with no bids
    - _Requirements: 3.2, 3.4, 3.5, 4.1-4.4_

- [x] 4. Implement squad validation logic




  - [x] 4.1 Create SquadValidator class with validation methods


    - Implement meetsMinimumRequirements (checks >= 18 players)
    - Implement canAddPlayer (checks max 25 players, max 8 overseas)
    - Implement hasMinimumBudget calculation
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_


  - [x] 4.2 Write property test for squad validation

    - **Property 3: Squad validation comprehensiveness**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**

  - [x] 4.3 Write property test for minimum budget enforcement


    - **Property 4: Minimum budget enforcement**
    - **Validates: Requirements 2.5**

  - [x] 4.4 Write unit tests for squad validator boundary cases


    - Test with exactly 17, 18, 25, 26 players
    - Test with exactly 7, 8, 9 overseas players
    - Test minimum budget edge cases
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

- [x] 5. Implement RTM card mechanics





  - [x] 5.1 Add RTM card logic to bidding engine


    - Implement useRTMCard method
    - Validate RTM cards remaining > 0
    - Award player to RTM team at highest bid
    - Deduct RTM card count and purse amount
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 5.2 Write property test for RTM mechanics


    - **Property 9: RTM card mechanics**
    - **Validates: Requirements 5.2, 5.3, 5.4**

  - [x] 5.3 Write unit tests for RTM edge cases


    - Test RTM with 0 cards remaining
    - Test RTM with insufficient purse
    - Test RTM card count decrement
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 6. Implement AI decision engine



  - [x] 6.1 Create AIDecisionEngine class with strategy profiles


    - Define behavior parameters for each AIStrategyProfile
    - Implement calculatePlayerValuation method using rating and strategy
    - _Requirements: 6.1, 6.2, 7.1, 7.4_

  - [x] 6.2 Write property test for AI valuation bounds


    - **Property 11: AI valuation bounds**
    - **Validates: Requirements 7.1**

  - [x] 6.3 Write property test for AI valuation variation


    - **Property 13: AI valuation variation**
    - **Validates: Requirements 7.4**

  - [x] 6.4 Implement shouldBid method


    - Compare current bid against hidden valuation
    - Consider team's remaining purse and squad needs
    - Return boolean decision
    - _Requirements: 7.2, 7.3_

  - [x] 6.5 Write property test for AI bidding ceiling



    - **Property 12: AI bidding ceiling**
    - **Validates: Requirements 7.3**

  - [x] 6.6 Implement getNextBid method

    - Calculate next valid bid using current slab increment
    - Ensure bid doesn't exceed valuation
    - _Requirements: 7.2, 7.3_

  - [x] 6.7 Implement shouldUseRTM method

    - Evaluate if player value justifies RTM usage
    - Consider remaining RTM cards and squad needs
    - _Requirements: 5.2_

  - [x] 6.8 Write unit tests for AI decision logic


    - Test each strategy profile produces different behaviors
    - Test AI respects purse constraints
    - Test AI respects squad constraints
    - _Requirements: 6.1, 6.2, 7.1, 7.2, 7.3, 7.4_

- [x] 7. Implement auction orchestration





  - [x] 7.1 Create AuctionController class


    - Initialize auction with 9 teams (1 user, 8 AI)
    - Assign unique strategy profiles to AI teams
    - Set initial purse to 10000 Lakhs for all teams
    - Allocate RTM cards to all teams
    - _Requirements: 1.1, 5.1, 6.1_

  - [x] 7.2 Write property test for auction initialization


    - **Property 1: Auction initialization purse equality**
    - **Validates: Requirements 1.1**

  - [x] 7.3 Write property test for AI strategy uniqueness


    - **Property 10: AI strategy profile uniqueness**
    - **Validates: Requirements 6.1**

  - [x] 7.4 Implement auction game loop


    - Present player for auction
    - Start 10-second bidding timer
    - Process user and AI bids
    - Handle timer countdown and expiration
    - Finalize player sale
    - Move to next player
    - _Requirements: 1.3, 3.1, 3.2, 3.3_

  - [x] 7.5 Implement purse tracking

    - Update team purse after each successful bid
    - Calculate remaining purse correctly
    - _Requirements: 1.2_

  - [x] 7.6 Write property test for purse calculation


    - **Property 2: Purse calculation correctness**
    - **Validates: Requirements 1.2, 5.5**

  - [x] 7.7 Implement auction completion logic

    - Verify all teams meet minimum squad requirements
    - Transition to league season phase
    - _Requirements: 1.3, 1.5_

  - [x] 7.8 Write unit tests for auction orchestration


    - Test complete auction flow from start to finish
    - Test auction with various bidding scenarios
    - Test auction completion validation
    - _Requirements: 1.1, 1.2, 1.3, 1.5_

- [x] 8. Checkpoint - Ensure all tests pass


  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement league season simulator





  - [x] 9.1 Create LeagueSimulator class


    - Implement generateFixtures method for 9 teams
    - Ensure each team plays exactly 14 matches
    - _Requirements: 8.2_

  - [x] 9.2 Write property test for fixture generation


    - **Property 14: League fixture generation**
    - **Validates: Requirements 8.2**

  - [x] 9.3 Implement calculateTeamStrength method

    - Calculate average player rating for squad
    - Weight by player roles and positions
    - _Requirements: 8.3_

  - [x] 9.4 Implement simulateMatch method

    - Use team strengths to determine probabilistic outcome
    - Higher strength teams should win more often
    - _Requirements: 8.3_

  - [x] 9.5 Write property test for match outcomes


    - **Property 15: Match outcome determinism**
    - **Validates: Requirements 8.3**

  - [x] 9.6 Implement generateStandings method

    - Calculate wins, losses, and points for each team
    - Sort teams by wins (descending)
    - _Requirements: 8.4, 8.5_

  - [x] 9.7 Write property test for standings calculation


    - **Property 16: Standings calculation correctness**
    - **Validates: Requirements 8.4**

  - [x] 9.8 Write unit tests for league simulator


    - Test fixture generation with 9 teams
    - Test standings with various win/loss scenarios
    - Test team strength calculation
    - _Requirements: 8.2, 8.3, 8.4, 8.5_

- [x] 10. Implement state management





  - [x] 10.1 Set up Redux Toolkit or Zustand store


    - Create store configuration
    - Define root state shape
    - Set up dev tools integration
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 10.2 Create auction state slice


    - Define actions for bid placement, timer updates, player sales
    - Implement reducers with immutable updates
    - Add selectors for derived state
    - _Requirements: 1.1, 1.2, 3.1, 3.2, 3.3_

  - [x] 10.3 Create league state slice


    - Define actions for match simulation, standings updates
    - Implement reducers for league progression
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [x] 10.4 Integrate bidding engine with state management


    - Connect BiddingEngine methods to Redux actions
    - Ensure state updates are immutable
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [x] 10.5 Integrate AI decision engine with state management


    - Trigger AI decisions on state changes
    - Process AI bids through Redux actions
    - _Requirements: 6.1, 6.2, 7.1, 7.2, 7.3_

  - [x] 10.6 Write unit tests for state management


    - Test reducers produce correct state updates
    - Test selectors return correct derived state
    - Test action creators
    - _Requirements: 1.1, 1.2, 3.1, 3.2, 3.3_

- [x] 11. Implement persistence layer





  - [x] 11.1 Create persistence service using AsyncStorage


    - Implement saveAuctionState method
    - Implement loadAuctionState method
    - Implement saveLeagueState method
    - Implement loadLeagueState method
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

  - [x] 11.2 Implement state serialization

    - Convert state to JSON-serializable format
    - Include all critical fields (teams, purses, squads, timer, RTM cards)
    - _Requirements: 12.3_

  - [x] 11.3 Implement state validation on load

    - Validate schema of loaded state
    - Check data integrity
    - Reject corrupted states
    - _Requirements: 12.5_

  - [x] 11.4 Write property test for persistence round-trip


    - **Property 17: State persistence round-trip**
    - **Validates: Requirements 12.1, 12.2, 12.3, 12.4**

  - [x] 11.5 Write property test for state validation


    - **Property 18: Loaded state validation**
    - **Validates: Requirements 12.5**

  - [x] 11.6 Integrate persistence with state management


    - Auto-save on critical state changes
    - Load saved state on app launch
    - Handle save/load errors gracefully
    - _Requirements: 12.1, 12.2_

  - [x] 11.7 Write unit tests for persistence

    - Test save and load operations
    - Test error handling (storage full, corrupted data)
    - Test state validation logic
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [-] 12. Implement timer management



  - [x] 12.1 Create timer service


    - Implement countdown timer with 100ms tick interval
    - Emit timer updates to state management
    - Handle timer pause and resume
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 12.2 Integrate timer with auction controller


    - Start timer when player is presented
    - Reset timer on valid bid
    - Trigger player sale when timer reaches zero
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 12.3 Write unit tests for timer service





    - Test timer countdown behavior
    - Test timer reset on bid
    - Test timer expiration triggers correct action
    - _Requirements: 3.1, 3.2, 3.3_

- [x] 13. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Implement UI components - Auction screen




  - [x] 14.1 Create AuctionScreen component


    - Display current player information (name, rating, role, nationality)
    - Show current bid and bidding timer
    - Display user team info (purse, squad size, overseas count, RTM cards)
    - _Requirements: 1.4, 9.1, 9.3, 9.4, 11.1, 11.5_

  - [x] 14.2 Create BidButton component


    - Touch-friendly button with appropriate sizing
    - Display next valid bid amount
    - Disable when bid is invalid
    - Show validation errors
    - _Requirements: 9.1, 9.2, 9.3_

  - [x] 14.3 Create RTMButton component


    - Touch-friendly RTM card button
    - Show remaining RTM cards
    - Disable when no RTM cards available
    - _Requirements: 5.1, 5.2, 9.1, 9.2_

  - [x] 14.4 Create TimerDisplay component


    - Visual countdown with smooth animation
    - Clear visibility on mobile screens
    - Color changes as time runs low
    - _Requirements: 3.1, 9.4_

  - [x] 14.5 Create PlayerCard component


    - Display player details in card format
    - Show rating, role, nationality, base price
    - Responsive layout for mobile
    - _Requirements: 1.4, 9.3, 11.1_

  - [x] 14.6 Create TeamInfoPanel component


    - Display team name, purse, squad size
    - Show overseas player count
    - Show RTM cards remaining
    - _Requirements: 11.5_

  - [x] 14.7 Connect AuctionScreen to state management


    - Subscribe to auction state updates
    - Dispatch bid actions on button press
    - Update UI in real-time as state changes
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 15. Implement UI components - Squad view




  - [x] 15.1 Create SquadScreen component


    - Display all acquired players in list
    - Show purchase price for each player
    - Display squad statistics (total players, overseas count)
    - _Requirements: 11.2, 11.5_

  - [x] 15.2 Create PlayerListItem component


    - Show player name, role, rating
    - Display purchase price
    - Indicate if player is overseas
    - _Requirements: 11.2_

  - [x] 15.3 Connect SquadScreen to state management


    - Subscribe to team squad updates
    - Display real-time squad composition
    - _Requirements: 10.5, 11.2_

- [x] 16. Implement UI components - AI teams view




  - [x] 16.1 Create AITeamsScreen component


    - List all 8 AI teams
    - Display strategy profile for each team
    - Show remaining purse and squad size
    - _Requirements: 6.3, 11.3_

  - [x] 16.2 Create AITeamCard component


    - Display team name and strategy profile
    - Show purse and squad statistics
    - Touch-friendly for viewing details
    - _Requirements: 6.3, 9.1, 9.2, 11.3_

  - [x] 16.3 Connect AITeamsScreen to state management


    - Subscribe to AI team state updates
    - Ensure hidden valuations are not displayed
    - _Requirements: 7.5, 11.3_

- [x] 17. Implement UI components - League season





  - [x] 17.1 Create LeagueSeasonScreen component


    - Display league standings table
    - Show user team's matches and results
    - Display championship winner
    - _Requirements: 8.4, 8.5_

  - [x] 17.2 Create StandingsTable component


    - List all teams sorted by wins
    - Show wins, losses, points
    - Highlight user team
    - _Requirements: 8.4, 8.5_

  - [x] 17.3 Create MatchResultCard component


    - Display match details (teams, winner)
    - Show match outcome clearly
    - _Requirements: 8.3, 8.5_

  - [x] 17.4 Connect LeagueSeasonScreen to state management


    - Subscribe to league state updates
    - Trigger match simulations
    - Display final standings
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 18. Implement navigation




  - [x] 18.1 Set up React Navigation


    - Configure stack navigator
    - Define screen routes (Auction, Squad, AITeams, LeagueSeason)
    - Implement mobile-appropriate transitions
    - _Requirements: 9.5_

  - [x] 18.2 Implement navigation flow


    - Navigate from auction to squad view
    - Navigate to AI teams view
    - Transition to league season after auction completion
    - _Requirements: 1.3, 8.1, 9.5_

  - [x] 18.3 Add navigation UI elements


    - Create tab bar or drawer navigation
    - Add back buttons where appropriate
    - Ensure touch-friendly navigation controls
    - _Requirements: 9.1, 9.2, 9.5_

- [ ] 19. Implement player data generation




  - [x] 19.1 Create player database


    - Generate realistic player names
    - Assign ratings (70-100) with appropriate distribution
    - Assign roles and nationalities
    - Set base prices correlated with ratings
    - _Requirements: 1.4_

  - [x] 19.2 Create player pool initialization


    - Load player data on app launch
    - Shuffle players for auction order
    - _Requirements: 1.1, 1.4_

  - [x] 19.3 Write unit tests for player generation


    - Test rating distribution
    - Test base price correlation with rating
    - Test role and nationality assignment
    - _Requirements: 1.4_

- [x] 20. Implement error handling and user feedback







  - [x] 20.1 Add error handling for bid validation


    - Display insufficient purse errors
    - Show invalid increment errors with correct amount
    - Display squad constraint violations
    - _Requirements: 3.4, 3.5, 4.5, 2.2, 2.3_

  - [x] 20.2 Add error handling for persistence


    - Handle save failures with retry logic
    - Handle load failures with user options
    - Validate and reject corrupted data
    - _Requirements: 12.1, 12.2, 12.5_

  - [x] 20.3 Add user feedback for actions


    - Show success messages for successful bids
    - Display player sold notifications
    - Show RTM card usage confirmation
    - _Requirements: 5.2, 3.2_

  - [x] 20.4 Implement haptic feedback


    - Vibrate on bid placement
    - Vibrate on player sold
    - Vibrate on RTM card usage
    - _Requirements: 9.1_




- [x] 21. Implement accessibility features


  - [x] 21.1 Add accessibility labels

    - Label all interactive elements
    - Provide descriptive labels for screen readers
    - _Requirements: 9.1_

  - [x] 21.2 Ensure touch target sizing


    - Verify all buttons meet 44x44pt minimum
    - Add padding where necessary
    - _Requirements: 9.2_

  - [x] 21.3 Implement color contrast


    - Verify WCAG AA compliance for all text
    - Adjust colors if necessary
    - _Requirements: 9.1_

  - [x] 21.4 Support system preferences


    - Respect system font size settings
    - Respect reduced motion preferences
    - _Requirements: 9.1_

- [x] 22. Polish and optimization





  - [x] 22.1 Optimize performance


    - Add memoization for expensive calculations
    - Implement virtual lists for large player pools
    - Debounce rapid button presses
    - _Requirements: 9.1, 9.3_

  - [x] 22.2 Add loading states


    - Show loading indicators during state transitions
    - Display progress during league simulation
    - _Requirements: 8.3_

  - [x] 22.3 Improve animations


    - Add smooth transitions between screens
    - Animate timer countdown
    - Animate bid updates
    - _Requirements: 9.4, 9.5_

  - [x] 22.4 Test on multiple devices


    - Test on various iOS devices
    - Test on various Android devices
    - Verify responsive layouts
    - _Requirements: 9.1, 9.3_

- [x] 23. Final checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.
