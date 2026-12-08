
import {useColorScheme} from 'react-native';

// ==========================================
// APPLICATION THEME
// ==========================================

export function useColors() {
  const colorScheme = useColorScheme();

  const dark = colorScheme === 'dark';

  return {
    // Theme mode
    dark,

    // Background colors
    bg: dark ? '#15131F' : '#F8F7FC',
    card: dark ? '#242131' : '#FFFFFF',

    // Text colors
    text: dark ? '#F9F7FF' : '#17152B',
    muted: dark ? '#B8B2C9' : '#716C80',

    // Brand colors
    primary: dark ? '#BCA4FF' : '#5423B5',
    soft: dark ? '#382B56' : '#EDE6FF',

    // Border color
    border: dark ? '#393449' : '#E7E3EF',

    // Success colors
    green: dark ? '#A0E8B8' : '#166534',
    greenBg: dark ? '#183C2C' : '#E4F5E9',

    // Warning colors
    warn: dark ? '#FCD68A' : '#925514',
    warnBg: dark ? '#48341D' : '#FFF1D8',
  };
}
