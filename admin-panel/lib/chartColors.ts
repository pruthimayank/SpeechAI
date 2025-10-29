// Chart colors that match the theme
export function getChartColors(isDark: boolean = false) {
  if (isDark) {
    return {
      primary: "hsl(0, 0%, 95%)",        // --primary in dark mode
      secondary: "hsl(0, 0%, 18%)",     // --secondary in dark mode
      accent: "hsl(0, 0%, 20%)",        // --accent in dark mode
      muted: "hsl(0, 0%, 60%)",         // --muted-foreground in dark mode
      destructive: "hsl(0, 72%, 51%)",  // --destructive
      border: "hsl(0, 0%, 20%)",        // --border in dark mode
      // Chart series colors (grayscale with variations)
      series: [
        "hsl(0, 0%, 95%)",   // primary/white
        "hsl(0, 0%, 75%)",   // light gray
        "hsl(0, 0%, 55%)",   // medium gray
        "hsl(0, 0%, 40%)",   // darker gray
        "hsl(0, 0%, 85%)",   // very light gray
        "hsl(0, 0%, 65%)",   // medium-light gray
        "hsl(0, 0%, 50%)",   // mid gray
      ],
    };
  } else {
    return {
      primary: "hsl(0, 0%, 20%)",       // --primary in light mode
      secondary: "hsl(0, 0%, 96%)",    // --secondary in light mode
      accent: "hsl(0, 0%, 94%)",       // --accent in light mode
      muted: "hsl(0, 0%, 45%)",        // --muted-foreground in light mode
      destructive: "hsl(0, 72%, 51%)", // --destructive
      border: "hsl(0, 0%, 90%)",       // --border in light mode
      // Chart series colors (grayscale with variations)
      series: [
        "hsl(0, 0%, 20%)",   // primary/dark
        "hsl(0, 0%, 40%)",   // dark gray
        "hsl(0, 0%, 55%)",   // medium gray
        "hsl(0, 0%, 70%)",   // light gray
        "hsl(0, 0%, 30%)",   // darker gray
        "hsl(0, 0%, 60%)",   // medium-light gray
        "hsl(0, 0%, 50%)",   // mid gray
      ],
    };
  }
}

export function useChartColors() {
  if (typeof window === "undefined") {
    return getChartColors(false);
  }
  
  const isDark = document.documentElement.classList.contains("dark");
  return getChartColors(isDark);
}

