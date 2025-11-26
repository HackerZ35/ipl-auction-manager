/**
 * AppNavigator - Main navigation configuration
 * Requirements: 9.5, 1.3, 8.1
 */

import React, { useEffect, useRef } from 'react';
import { Text, Platform } from 'react-native';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAccessibility } from '../utils/useAccessibility';
import { AuctionScreen } from '../screens/AuctionScreen';
import { SquadScreen } from '../screens/SquadScreen';
import { AITeamsScreen } from '../screens/AITeamsScreen';
import { LeagueSeasonScreen } from '../screens/LeagueSeasonScreen';
import { useAppSelector } from '../store/hooks';
import { selectAuctionPhase } from '../store/slices/auctionSlice';
import { AuctionPhase } from '../models/types';

export type RootTabParamList = {
  Auction: undefined;
  Squad: undefined;
  AITeams: undefined;
  LeagueSeason: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export const AppNavigator: React.FC = () => {
  const navigationRef = useRef<NavigationContainerRef<RootTabParamList>>(null);
  const auctionPhase = useAppSelector(selectAuctionPhase);
  const { isReduceMotionEnabled } = useAccessibility();

  // Automatically navigate to League Season when auction completes (Requirements: 1.3, 8.1)
  useEffect(() => {
    if (auctionPhase === AuctionPhase.Completed && navigationRef.current) {
      // Navigate to League Season screen after auction completion
      navigationRef.current.navigate('LeagueSeason');
    }
  }, [auctionPhase]);

  return (
    <NavigationContainer ref={navigationRef}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false, // Screens have their own headers
          tabBarActiveTintColor: '#1976D2', // WCAG AA compliant blue
          tabBarInactiveTintColor: '#616161', // WCAG AA compliant gray
          // Smooth screen transitions (Requirements: 9.4, 9.5)
          animation: isReduceMotionEnabled ? 'fade' : (Platform.OS === 'ios' ? 'shift' : 'fade'),
          tabBarStyle: {
            height: 70, // Increased height for better touch targets (Requirements: 9.2)
            paddingBottom: 10,
            paddingTop: 10,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: '#E0E0E0',
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
            marginTop: 2,
          },
          tabBarItemStyle: {
            paddingVertical: 4, // Ensure minimum 44pt touch target height (Requirements: 9.1, 9.2)
          },
        }}
      >
        <Tab.Screen
          name="Auction"
          component={AuctionScreen}
          options={{
            tabBarLabel: 'Auction',
            tabBarIcon: ({ color }) => (
              <TabIcon icon="🏏" color={color} />
            ),
            tabBarAccessibilityLabel: 'Auction Screen', // Accessibility (Requirements: 9.1)
          }}
        />
        <Tab.Screen
          name="Squad"
          component={SquadScreen}
          options={{
            tabBarLabel: 'My Squad',
            tabBarIcon: ({ color }) => (
              <TabIcon icon="👥" color={color} />
            ),
            tabBarAccessibilityLabel: 'My Squad Screen', // Accessibility (Requirements: 9.1)
          }}
        />
        <Tab.Screen
          name="AITeams"
          component={AITeamsScreen}
          options={{
            tabBarLabel: 'AI Teams',
            tabBarIcon: ({ color }) => (
              <TabIcon icon="🤖" color={color} />
            ),
            tabBarAccessibilityLabel: 'AI Teams Screen', // Accessibility (Requirements: 9.1)
          }}
        />
        <Tab.Screen
          name="LeagueSeason"
          component={LeagueSeasonScreen}
          options={{
            tabBarLabel: 'League',
            tabBarIcon: ({ color }) => (
              <TabIcon icon="🏆" color={color} />
            ),
            tabBarAccessibilityLabel: 'League Season Screen', // Accessibility (Requirements: 9.1)
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

// Simple icon component using emoji (Requirements: 9.1, 9.2)
interface TabIconProps {
  icon: string;
  color: string;
}

const TabIcon: React.FC<TabIconProps> = ({ icon }) => {
  return (
    <Text 
      style={{ 
        fontSize: 26, // Larger icon for better visibility
        lineHeight: 30, // Ensure proper vertical spacing
      }}
    >
      {icon}
    </Text>
  );
};
