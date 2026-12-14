import React, { useMemo } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { LinkBudgetProvider } from './src/context/LinkBudgetContext';
import LinkBudgetScreen from './src/screens/LinkBudgetScreen';
import GraphsScreen from './src/screens/GraphsScreen';
import ConverterScreen from './src/screens/ConverterScreen';
import FormulasScreen from './src/screens/FormulasScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Simulador: { active: 'radio', inactive: 'radio-outline' },
  'Gráficos': { active: 'stats-chart', inactive: 'stats-chart-outline' },
  Conversor: { active: 'swap-horizontal', inactive: 'swap-horizontal-outline' },
  'Fórmulas': { active: 'book', inactive: 'book-outline' },
};

function MainNavigator() {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.accent,
        background: theme.bg,
        card: theme.surface,
        text: theme.textPrimary,
        border: theme.border,
        notification: theme.accent,
      },
    };
  }, [theme, isDark]);

  const tabPaddingBottom = Math.max(insets.bottom, 12);
  const tabHeight = Math.max(64, 60 + insets.bottom);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={theme.bg} />
      <NavigationContainer theme={navTheme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
              borderTopWidth: 1,
              height: tabHeight,
              paddingBottom: tabPaddingBottom,
              paddingTop: 6,
              elevation: 8,
            },
            tabBarActiveTintColor: theme.accent,
            tabBarInactiveTintColor: theme.textMuted,
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '700',
            },
            tabBarIcon: ({ focused, color, size }) => {
              const icons = TAB_ICONS[route.name] || {
                active: 'ellipse',
                inactive: 'ellipse-outline',
              };
              return (
                <Ionicons
                  name={focused ? icons.active : icons.inactive}
                  size={size}
                  color={color}
                />
              );
            },
          })}
        >
          <Tab.Screen name="Simulador" component={LinkBudgetScreen} />
          <Tab.Screen name="Gráficos" component={GraphsScreen} />
          <Tab.Screen name="Conversor" component={ConverterScreen} />
          <Tab.Screen name="Fórmulas" component={FormulasScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <LinkBudgetProvider>
          <MainNavigator />
        </LinkBudgetProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
