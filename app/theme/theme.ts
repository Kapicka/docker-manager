import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1d6f86",
      dark: "#155366"
    },
    secondary: {
      main: "#5d6b78"
    },
    background: {
      default: "#f4f6f8",
      paper: "#ffffff"
    },
    success: {
      main: "#1f8a5b"
    },
    warning: {
      main: "#b97813"
    },
    error: {
      main: "#b4232a"
    }
  },
  shape: {
    borderRadius: 6
  },
  typography: {
    fontFamily:
      "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: {
      fontSize: "1.5rem",
      fontWeight: 650,
      letterSpacing: 0
    },
    h2: {
      fontSize: "1.05rem",
      fontWeight: 650,
      letterSpacing: 0
    },
    button: {
      textTransform: "none",
      fontWeight: 600
    }
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #d8e0e7",
          boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)"
        }
      }
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: "#5d6b78",
          fontSize: "0.78rem",
          fontWeight: 700,
          textTransform: "uppercase"
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          fontWeight: 650
        }
      }
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true
      }
    }
  }
});
