# IPL Auction Manager

A fully-featured IPL (Indian Premier League) cricket auction simulation game built with React Native and TypeScript.

## Features

- **Complete Auction System**: Simulate IPL player auctions with 9 teams (1 user-controlled, 8 AI)
- **Smart AI Opponents**: 8 unique AI strategies (Aggressive, Balanced, Conservative, Star-Focused, etc.)
- **RTM Cards**: Right to Match card mechanics
- **Squad Management**: Enforce IPL squad rules (18-25 players, max 8 overseas)
- **League Simulation**: Simulate a full league season with 14 matches per team
- **Real-time Bidding**: 10-second countdown timer with dynamic bid increments
- **Persistent State**: Save and resume auctions

## Tech Stack

- React Native 0.82
- TypeScript (strict mode)
- Zustand (state management)
- AsyncStorage (persistence)
- Jest (testing - 232 tests, all passing)

## Project Status

✅ **100% Complete** - All 23 implementation tasks completed
✅ **Fully Tested** - 232 unit and property-based tests passing
✅ **Production Ready** - All features implemented and validated

## Installation

```bash
# Install dependencies
npm install

# Run tests
npm test

# Start Metro bundler
npx react-native start

# Run on Android (in another terminal)
npx react-native run-android

# Run on iOS (in another terminal)
npx react-native run-ios
```

## Requirements

- Node.js 16+
- React Native development environment
- Android Studio (for Android) or Xcode (for iOS)

## Game Rules

- **Starting Purse**: ₹100 Crore per team
- **Squad Size**: 18-25 players (minimum 18 to complete auction)
- **Overseas Limit**: Maximum 8 overseas players
- **RTM Cards**: 6 per team
- **Bid Increments**:
  - ₹0-1 Cr: ₹10 Lakhs
  - ₹1-2 Cr: ₹20 Lakhs
  - ₹2-5 Cr: ₹25 Lakhs
  - ₹5+ Cr: ₹50 Lakhs

## Architecture

The project follows a clean architecture with:
- Domain models and business logic
- Service layer for auction orchestration
- AI decision engine with multiple strategies
- Persistent state management
- Comprehensive test coverage

## Testing

Run the full test suite:
```bash
npm test
```

The project includes:
- Unit tests for all core logic
- Property-based tests for correctness properties
- Integration tests for complete workflows

## Credits

**Created by: Saif Ali (HackerZ35)**

Game concept, design, and development by Saif Ali.

## License

MIT

## Development

Built using Kiro AI-assisted development with formal specification and property-based testing methodology.
