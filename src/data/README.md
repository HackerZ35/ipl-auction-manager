# IPL Player Database

This directory contains the real IPL player database with authentic stats and team information.

## Player Data Structure

Each player includes:

### Basic Info
- **id**: Unique identifier
- **name**: Real player name
- **rating**: Overall skill rating (70-100)
- **role**: Batsman, Bowler, All-Rounder, or Wicket-Keeper
- **nationality**: Player's country
- **basePrice**: Starting auction price in Lakhs
- **isOverseas**: Whether player is non-Indian
- **age**: Current age

### Batting Stats (for batsmen/all-rounders)
- **matches**: IPL matches played
- **runs**: Total runs scored
- **average**: Batting average
- **strikeRate**: Strike rate
- **fifties**: Number of 50+ scores
- **hundreds**: Number of 100+ scores
- **highestScore**: Highest individual score

### Bowling Stats (for bowlers/all-rounders)
- **matches**: IPL matches played
- **wickets**: Total wickets taken
- **average**: Bowling average
- **economy**: Economy rate
- **strikeRate**: Bowling strike rate
- **bestFigures**: Best bowling figures (e.g., "4/15")
- **bowlingType**: Fast, Medium, Spin, Off-Spin, or Leg-Spin

### Additional Info
- **previousIPLTeam**: Last IPL team (for RTM card logic)
- **imageUrl**: Optional player image URL

## Player Categories

### Star Players (Rating 90-100)
- Elite performers like Virat Kohli (98), Jasprit Bumrah (99), Rohit Sharma (96)
- Base price: ₹150-200 Lakhs

### Premium Players (Rating 85-89)
- High-quality players like Shubman Gill (89), Mohammed Shami (91)
- Base price: ₹80-120 Lakhs

### Good Players (Rating 80-84)
- Solid performers like Ishan Kishan (84), Arshdeep Singh (84)
- Base price: ₹60-90 Lakhs

### Solid Players (Rating 75-79)
- Reliable squad members
- Base price: ₹40-60 Lakhs

### Emerging Players (Rating 70-74)
- Young talents and prospects
- Base price: ₹30-50 Lakhs

## Real IPL Teams

The database includes all 10 current IPL franchises:
1. Mumbai Indians
2. Chennai Super Kings
3. Royal Challengers Bangalore
4. Kolkata Knight Riders
5. Delhi Capitals
6. Punjab Kings
7. Rajasthan Royals
8. Sunrisers Hyderabad
9. Gujarat Titans
10. Lucknow Super Giants

## Usage

```typescript
import { IPL_PLAYERS, getShuffledPlayers, getPlayersByRole, getTopPlayers } from './data';

// Get all players
const allPlayers = IPL_PLAYERS;

// Get shuffled players for auction
const auctionPool = getShuffledPlayers();

// Get players by role
const batsmen = getPlayersByRole(PlayerRole.Batsman);

// Get top 20 players by rating
const topPlayers = getTopPlayers(20);
```

## Stats Source

Stats are approximate based on IPL career performance up to 2024 season. Ratings are subjective assessments based on:
- Overall IPL performance
- Recent form
- Impact in matches
- Consistency
- Versatility

## Notes

- All stats are in IPL T20 format
- Ratings may not reflect real-time form
- Base prices are estimates for auction simulation
- Some players may have retired or moved leagues since data compilation
