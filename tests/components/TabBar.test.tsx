import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TabBar } from '../../src/navigation/TabBar';
import { tabs } from '../../src/navigation/tabs';
import { ThemeProvider } from '../../src/theme/ThemeProvider';
import { colors } from '../../src/theme/colors';
import { AppText } from '../../src/ui/AppText';

const Tab = createBottomTabNavigator();

async function renderTabs() {
  return await render(
    <ThemeProvider appearance="light">
      <NavigationContainer>
        <Tab.Navigator
          tabBar={props => <TabBar {...props} />}
          screenOptions={{ headerShown: false }}>
          {tabs.map(t => (
            <Tab.Screen key={t.route} name={t.route}>
              {() => <AppText>{`screen:${t.route}`}</AppText>}
            </Tab.Screen>
          ))}
        </Tab.Navigator>
      </NavigationContainer>
    </ThemeProvider>,
  );
}

function labelColor(label: string) {
  return StyleSheet.flatten(screen.getByText(label).props.style).color;
}

describe('TabBar', () => {
  it('shows the four tabs in config order with Home selected', async () => {
    await renderTabs();
    const items = screen.getAllByRole('tab');
    expect(items).toHaveLength(4);
    expect(items.map(i => i.props.accessibilityLabel)).toEqual(tabs.map(t => t.label));

    expect(screen.getByRole('tab', { name: 'الرئيسية' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'القرآن' })).not.toBeSelected();
    expect(labelColor('الرئيسية')).toBe(colors.light.primary);
    expect(labelColor('القرآن')).toBe(colors.light.nav);
  });

  it('pressing a tab opens it and moves the highlight', async () => {
    await renderTabs();
    await fireEvent.press(screen.getByRole('tab', { name: 'المواقيت' }));
    expect(screen.getByText('screen:Prayer')).toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'المواقيت' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'الرئيسية' })).not.toBeSelected();
    expect(labelColor('المواقيت')).toBe(colors.light.primary);
    expect(labelColor('الرئيسية')).toBe(colors.light.nav);
  });
});
