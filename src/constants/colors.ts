const colors = {
  light: {
    // Primary Colors
    primary: "#2B6CB0", // Primary Blue
    accent: "#ED8936", // Warm Orange

    // Secondary Colors
    navy: "#2A4365", // Deep Navy
    teal: "#38B2AC", // Soft Teal

    // Status Colors
    success: "#48BB78", // Green Success
    warning: "#ECC94B", // Warm Yellow
    error: "#F56565", // Coral Red

    // Neutral Colors
    gray: {
      dark: "#4A5568", // Dark Gray
      medium: "#A0AEC0", // Medium Gray
      light: "#EDF2F7", // Light Gray
    },

    // Background Colors
    background: {
      primary: "#FFFFFF", // Pure White
      secondary: "#F7FAFC", // Off White
    },

    // UI Specific Colors
    text: "#4A5568", // Uses Dark Gray for text
    tint: "#2B6CB0", // Uses Primary Blue for tint
    tabIconDefault: "#A0AEC0", // Uses Medium Gray for inactive tabs
    tabIconSelected: "#2B6CB0", // Uses Primary Blue for active tabs
  },
  dark: {
    // Primary Colors (same as light)
    primary: "#2B6CB0",
    accent: "#ED8936",

    // Secondary Colors (same as light)
    navy: "#2A4365",
    teal: "#38B2AC",

    // Status Colors (same as light)
    success: "#48BB78",
    warning: "#ECC94B",
    error: "#F56565",

    // Neutral Colors - Inverted for dark theme
    gray: {
      dark: "#EDF2F7", // Inverted - Uses Light Gray
      medium: "#A0AEC0", // Medium Gray stays the same
      light: "#4A5568", // Inverted - Uses Dark Gray
    },

    // Background Colors - Inverted for dark theme
    background: {
      primary: "#2A4365", // Uses Navy for primary background
      secondary: "#1A365D", // Darker version of Navy for secondary
    },

    // UI Specific Colors - Adapted for dark mode
    text: "#FFFFFF", // White text for dark mode
    tint: "#FFFFFF", // White tint for dark mode
    tabIconDefault: "#A0AEC0", // Uses Medium Gray for inactive tabs
    tabIconSelected: "#FFFFFF", // White for active tabs
  },
  // Gradient Combinations
  gradients: {
    primary: {
      start: "#2B6CB0", // Primary Blue
      end: "#4299E1", // Light Blue
    },
    accent: {
      start: "#ED8936", // Warm Orange
      end: "#F6AD55", // Light Orange
    },
  },
  // Opacity Variations for Primary Blue
  primaryOpacity: {
    100: "#2B6CB0",
    75: "#2B6CB0BF",
    50: "#2B6CB080",
    25: "#2B6CB040",
  },
  // Opacity Variations for Warm Orange
  accentOpacity: {
    100: "#ED8936",
    75: "#ED8936BF",
    50: "#ED893680",
    25: "#ED893640",
  },
};

export default colors;
