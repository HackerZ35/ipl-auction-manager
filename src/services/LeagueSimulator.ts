import { Team, Match, TeamStanding } from '../models';

/**
 * LeagueSimulator handles the simulation of the IPL league season
 * after the auction is complete.
 */
export class LeagueSimulator {
  // Cache for team strength calculations to avoid recalculation
  private strengthCache: Map<string, number> = new Map();
  /**
   * Generates fixtures for a 9-team league where each team plays exactly 14 matches.
   * 
   * In a 9-team league, a full round-robin would be 8 matches per team (play each other once).
   * To reach 14 matches per team, we need additional matches.
   * 
   * Strategy: Each team plays every other team once (8 matches), then we add 6 more matches
   * per team by having teams play some opponents twice.
   * 
   * @param teams - Array of 9 teams
   * @returns Array of Match objects
   */
  generateFixtures(teams: Team[]): Match[] {
    if (teams.length !== 9) {
      throw new Error('League requires exactly 9 teams');
    }

    const fixtures: Match[] = [];
    let matchId = 1;

    // Round 1: Each team plays every other team once (8 matches per team)
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        fixtures.push({
          id: `match-${matchId++}`,
          homeTeam: teams[i].id,
          awayTeam: teams[j].id,
          winner: null,
          completed: false,
        });
      }
    }

    // Round 2: Add 6 more matches per team to reach 14 total
    // We'll have each team play 6 randomly selected opponents again
    // Total matches needed: (9 teams * 14 matches) / 2 = 63 matches
    // We have 36 matches from round 1, need 27 more matches
    
    const matchesPerTeam = new Map<string, number>();
    teams.forEach(team => matchesPerTeam.set(team.id, 8)); // Already have 8 from round 1

    // Create additional matches until each team has 14
    let attempts = 0;
    const maxAttempts = 1000;
    
    while (attempts < maxAttempts) {
      attempts++;
      
      // Find teams that need more matches
      const teamsNeedingMatches = teams.filter(
        team => (matchesPerTeam.get(team.id) || 0) < 14
      );
      
      if (teamsNeedingMatches.length === 0) break;
      
      // Try to pair teams that both need matches
      for (let i = 0; i < teamsNeedingMatches.length - 1; i++) {
        const team1 = teamsNeedingMatches[i];
        const team2 = teamsNeedingMatches[i + 1];
        
        const team1Matches = matchesPerTeam.get(team1.id) || 0;
        const team2Matches = matchesPerTeam.get(team2.id) || 0;
        
        if (team1Matches < 14 && team2Matches < 14) {
          fixtures.push({
            id: `match-${matchId++}`,
            homeTeam: team1.id,
            awayTeam: team2.id,
            winner: null,
            completed: false,
          });
          
          matchesPerTeam.set(team1.id, team1Matches + 1);
          matchesPerTeam.set(team2.id, team2Matches + 1);
        }
      }
    }

    return fixtures;
  }

  /**
   * Calculates team strength based on squad player ratings.
   * Higher rated players contribute more to team strength.
   * Uses memoization to cache results for performance.
   * 
   * @param team - Team to calculate strength for
   * @returns Numerical strength value
   */
  calculateTeamStrength(team: Team): number {
    // Check cache first (memoization for expensive calculation)
    const cached = this.strengthCache.get(team.id);
    if (cached !== undefined) {
      return cached;
    }

    if (team.squad.length === 0) {
      this.strengthCache.set(team.id, 0);
      return 0;
    }

    // Calculate average rating of all players
    const totalRating = team.squad.reduce((sum, player) => sum + player.rating, 0);
    const averageRating = totalRating / team.squad.length;

    // Weight by role distribution (balanced teams are stronger)
    const roleCount = new Map<string, number>();
    team.squad.forEach(player => {
      roleCount.set(player.role, (roleCount.get(player.role) || 0) + 1);
    });

    // Ideal distribution bonus (having players in all roles)
    const uniqueRoles = roleCount.size;
    const balanceBonus = uniqueRoles * 2; // Up to 8 bonus points for having all 4 roles

    const strength = averageRating + balanceBonus;
    
    // Cache the result
    this.strengthCache.set(team.id, strength);
    
    return strength;
  }

  /**
   * Clears the strength cache. Should be called when team squads change.
   */
  clearStrengthCache(): void {
    this.strengthCache.clear();
  }

  /**
   * Simulates a match between two teams using their squad strengths.
   * Higher strength teams have a higher probability of winning.
   * 
   * @param homeTeam - Home team
   * @param awayTeam - Away team
   * @returns Match result with winner determined
   */
  simulateMatch(homeTeam: Team, awayTeam: Team): Match {
    const homeStrength = this.calculateTeamStrength(homeTeam);
    const awayStrength = this.calculateTeamStrength(awayTeam);

    // Calculate win probability based on strength difference
    // Using a logistic function to convert strength difference to probability
    const strengthDiff = homeStrength - awayStrength;
    const homeWinProbability = 1 / (1 + Math.exp(-strengthDiff / 10));

    // Simulate match outcome
    const randomValue = Math.random();
    const winner = randomValue < homeWinProbability ? homeTeam.id : awayTeam.id;

    return {
      id: `match-${homeTeam.id}-vs-${awayTeam.id}`,
      homeTeam: homeTeam.id,
      awayTeam: awayTeam.id,
      winner,
      completed: true,
    };
  }

  /**
   * Generates standings from completed matches.
   * Teams are ranked by wins (descending), with points equal to wins * 2.
   * 
   * @param matches - Array of completed matches
   * @returns Array of TeamStanding objects sorted by wins
   */
  generateStandings(matches: Match[]): TeamStanding[] {
    const standingsMap = new Map<string, TeamStanding>();

    // Initialize standings for all teams in matches
    matches.forEach(match => {
      if (!standingsMap.has(match.homeTeam)) {
        standingsMap.set(match.homeTeam, {
          teamId: match.homeTeam,
          wins: 0,
          losses: 0,
          points: 0,
        });
      }
      if (!standingsMap.has(match.awayTeam)) {
        standingsMap.set(match.awayTeam, {
          teamId: match.awayTeam,
          wins: 0,
          losses: 0,
          points: 0,
        });
      }
    });

    // Calculate wins and losses from completed matches
    matches
      .filter(match => match.completed && match.winner !== null)
      .forEach(match => {
        const homeStanding = standingsMap.get(match.homeTeam)!;
        const awayStanding = standingsMap.get(match.awayTeam)!;

        if (match.winner === match.homeTeam) {
          homeStanding.wins++;
          awayStanding.losses++;
        } else if (match.winner === match.awayTeam) {
          awayStanding.wins++;
          homeStanding.losses++;
        }
      });

    // Calculate points (2 points per win)
    standingsMap.forEach(standing => {
      standing.points = standing.wins * 2;
    });

    // Convert to array and sort by wins (descending)
    return Array.from(standingsMap.values()).sort((a, b) => b.wins - a.wins);
  }
}
