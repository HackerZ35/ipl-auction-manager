# Requirements Document

## Introduction

IPL Auction Manager is a mobile-first, single-player sports strategy game built with React Native and TypeScript. The game simulates the Indian Premier League Mega Auction experience, where the player competes against 8 AI-controlled teams to build the strongest cricket squad within strict financial and regulatory constraints. The core gameplay revolves around authentic real-time bidding mechanics, strategic resource management using Right-to-Match (RTM) cards, and culminates in a simulated 14-game league season to determine the championship winner.

## Glossary

- **User Team**: The cricket franchise controlled by the human player
- **AI Team**: One of the eight computer-controlled cricket franchises
- **Mega Auction**: The primary auction event where all teams build their squads from scratch
- **Purse**: The total budget available to a team for purchasing players (₹100 Crore initially)
- **Squad**: The collection of players owned by a team
- **Overseas Player**: A cricket player who is not from India
- **RTM Card**: Right-to-Match card that allows a team to reclaim a player by matching the highest bid
- **Base Price**: The minimum starting bid amount for a player in the auction
- **Bid Increment**: The fixed amount by which bids must increase, determined by the current bid slab
- **Bid Slab**: A price range that determines the required bid increment (₹5L, ₹10L, ₹20L, or ₹25L)
- **Player Rating**: A numerical value (70-100) representing a player's overall skill level
- **AI Strategy Profile**: The visible behavioral pattern that defines how an AI team makes bidding decisions
- **Bidding Timer**: A 10-second countdown during which teams can place bids on a player
- **League Season**: A simulated 14-game tournament played after the auction using the assembled squads
- **Game System**: The IPL Auction Manager application

## Requirements

### Requirement 1

**User Story:** As a player, I want to participate in an authentic IPL Mega Auction experience, so that I can feel the strategic tension and excitement of building a cricket team within realistic constraints.

#### Acceptance Criteria

1. WHEN the Mega Auction begins THEN the Game System SHALL initialize all 9 teams (1 User Team and 8 AI Teams) with exactly ₹100 Crore in their Purse
2. WHEN a team's Purse is queried THEN the Game System SHALL return the remaining budget after deducting all successful bid amounts
3. WHEN the auction concludes THEN the Game System SHALL transition to the League Season simulation phase
4. WHEN a player is presented for auction THEN the Game System SHALL display the player's Base Price, rating, and relevant statistics
5. WHEN all players have been auctioned THEN the Game System SHALL verify that all teams meet the minimum squad requirements before proceeding

### Requirement 2

**User Story:** As a player, I want strict enforcement of IPL squad composition rules, so that my team-building decisions are constrained by authentic regulations.

#### Acceptance Criteria

1. WHEN a team attempts to finalize their Squad THEN the Game System SHALL verify the Squad contains at least 18 players
2. WHEN a team attempts to add a player to their Squad THEN the Game System SHALL prevent the addition if the Squad already contains 25 players
3. WHEN a team attempts to add an Overseas Player to their Squad THEN the Game System SHALL prevent the addition if the Squad already contains 8 Overseas Players
4. WHEN a team's Squad composition is validated THEN the Game System SHALL check all three constraints (minimum 18, maximum 25, maximum 8 overseas) simultaneously
5. WHEN a team has insufficient Purse to meet minimum squad requirements THEN the Game System SHALL prevent further high-value bids and display a warning

### Requirement 3

**User Story:** As a player, I want to experience real-time bidding with authentic IPL mechanics, so that the auction feels dynamic and strategically challenging.

#### Acceptance Criteria

1. WHEN a player is presented for auction THEN the Game System SHALL start a Bidding Timer of exactly 10 seconds
2. WHEN the Bidding Timer reaches zero and no new bids are placed THEN the Game System SHALL award the player to the team with the highest bid
3. WHEN a bid is placed THEN the Game System SHALL reset the Bidding Timer to 10 seconds
4. WHEN a team places a bid THEN the Game System SHALL validate that the bid amount follows the current Bid Slab increment rules
5. WHEN a team places a bid THEN the Game System SHALL verify the team has sufficient Purse remaining to cover the bid amount

### Requirement 4

**User Story:** As a player, I want the bidding system to enforce IPL's four-slab incremental rules, so that bid progression matches real auction dynamics.

#### Acceptance Criteria

1. WHEN the current bid is between ₹0 and ₹1 Crore THEN the Game System SHALL require bid increments of exactly ₹5 Lakhs
2. WHEN the current bid is between ₹1 Crore and ₹2 Crore THEN the Game System SHALL require bid increments of exactly ₹10 Lakhs
3. WHEN the current bid is between ₹2 Crore and ₹5 Crore THEN the Game System SHALL require bid increments of exactly ₹20 Lakhs
4. WHEN the current bid is above ₹5 Crore THEN the Game System SHALL require bid increments of exactly ₹25 Lakhs
5. WHEN a team attempts to place a bid with an incorrect increment THEN the Game System SHALL reject the bid and display the required increment amount

### Requirement 5

**User Story:** As a player, I want to use Right-to-Match (RTM) cards strategically, so that I can reclaim valuable players by matching the highest bid.

#### Acceptance Criteria

1. WHEN the auction begins THEN the Game System SHALL allocate a limited number of RTM Cards to each team
2. WHEN a team uses an RTM Card on a player THEN the Game System SHALL allow that team to acquire the player by matching the current highest bid
3. WHEN a team uses an RTM Card THEN the Game System SHALL deduct the RTM Card from that team's available count
4. WHEN a team attempts to use an RTM Card THEN the Game System SHALL verify the team has at least one RTM Card remaining
5. WHEN a team uses an RTM Card THEN the Game System SHALL deduct the matched bid amount from that team's Purse

### Requirement 6

**User Story:** As a player, I want to compete against AI opponents with distinct strategic profiles, so that each auction feels unique and challenging.

#### Acceptance Criteria

1. WHEN the auction begins THEN the Game System SHALL assign each AI Team a unique AI Strategy Profile from a predefined set
2. WHEN an AI Team evaluates a player THEN the Game System SHALL use that team's AI Strategy Profile to determine bidding behavior
3. WHEN displaying AI Team information THEN the Game System SHALL show each AI Team's AI Strategy Profile to the User Team
4. WHEN an AI Team makes a bidding decision THEN the Game System SHALL consider the player's Player Rating in combination with the AI Strategy Profile
5. WHEN multiple AI Teams are interested in a player THEN the Game System SHALL apply each team's AI Strategy Profile independently to create varied bidding patterns

### Requirement 7

**User Story:** As a player, I want AI opponents to use a hidden player valuation system, so that their bidding behavior is realistic and unpredictable.

#### Acceptance Criteria

1. WHEN a player is presented for auction THEN the Game System SHALL calculate a hidden valuation for each AI Team based on the player's Player Rating (70-100)
2. WHEN an AI Team evaluates whether to bid THEN the Game System SHALL compare the current bid price against the team's hidden valuation
3. WHEN an AI Team's hidden valuation is exceeded by the current bid THEN the Game System SHALL prevent that AI Team from bidding further on that player
4. WHEN calculating hidden valuations THEN the Game System SHALL incorporate the AI Strategy Profile to create variation between teams
5. WHEN displaying auction information to the User Team THEN the Game System SHALL not reveal any AI Team's hidden valuation

### Requirement 8

**User Story:** As a player, I want to simulate a 14-game league season after the auction, so that I can see how my squad performs and determine the championship winner.

#### Acceptance Criteria

1. WHEN the auction concludes and all squads are complete THEN the Game System SHALL initiate a League Season simulation
2. WHEN the League Season begins THEN the Game System SHALL schedule exactly 14 games for the User Team
3. WHEN simulating a game THEN the Game System SHALL use the Player Ratings of both teams' Squads to determine the outcome
4. WHEN the League Season concludes THEN the Game System SHALL rank all teams based on their win-loss records
5. WHEN displaying League Season results THEN the Game System SHALL show the User Team's final standing and declare the championship winner

### Requirement 9

**User Story:** As a player, I want a mobile-first interface optimized for touch interactions, so that I can play comfortably on my smartphone or tablet.

#### Acceptance Criteria

1. WHEN the application launches on a mobile device THEN the Game System SHALL render all UI components optimized for touch input
2. WHEN the User Team places a bid THEN the Game System SHALL provide touch-friendly buttons with appropriate sizing for finger taps
3. WHEN displaying auction information THEN the Game System SHALL use a responsive layout that adapts to various mobile screen sizes
4. WHEN the Bidding Timer is active THEN the Game System SHALL display a clear visual countdown that is easily visible on mobile screens
5. WHEN the user navigates between screens THEN the Game System SHALL use mobile-appropriate transitions and gestures

### Requirement 10

**User Story:** As a player, I want to see real-time updates during the auction, so that I can track the current bid, remaining time, and team budgets.

#### Acceptance Criteria

1. WHEN a bid is placed THEN the Game System SHALL update the displayed current bid amount immediately
2. WHEN the Bidding Timer counts down THEN the Game System SHALL update the displayed time remaining at least once per second
3. WHEN a team's Purse changes THEN the Game System SHALL update the displayed budget for that team immediately
4. WHEN a player is sold THEN the Game System SHALL display the final price and winning team before proceeding to the next player
5. WHEN the User Team's Squad composition changes THEN the Game System SHALL update the displayed player count and overseas player count immediately

### Requirement 11

**User Story:** As a player, I want to view detailed information about players and teams during the auction, so that I can make informed bidding decisions.

#### Acceptance Criteria

1. WHEN a player is presented for auction THEN the Game System SHALL display the player's name, Player Rating, role, and nationality
2. WHEN the User Team views their Squad THEN the Game System SHALL display all acquired players with their purchase prices
3. WHEN the User Team views an AI Team THEN the Game System SHALL display that team's AI Strategy Profile, remaining Purse, and Squad size
4. WHEN the User Team requests player details THEN the Game System SHALL provide expanded statistics and performance history
5. WHEN displaying team information THEN the Game System SHALL show the count of Overseas Players and remaining RTM Cards

### Requirement 12

**User Story:** As a player, I want the application to persist my game state, so that I can pause and resume the auction without losing progress.

#### Acceptance Criteria

1. WHEN the User Team exits the application during an auction THEN the Game System SHALL save the complete auction state
2. WHEN the User Team relaunches the application THEN the Game System SHALL restore the saved auction state and allow continuation
3. WHEN the auction state is saved THEN the Game System SHALL include all team Purses, Squads, current player, Bidding Timer state, and remaining RTM Cards
4. WHEN the League Season is in progress THEN the Game System SHALL save the current game results and standings
5. WHEN restoring saved state THEN the Game System SHALL validate data integrity before resuming gameplay
