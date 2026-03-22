import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { 
      main: "#7C3AED", // rsvpify purple
      light: "#A78BFA",
      dark: "#6D28D9",
    },
    secondary: { 
      main: "#7C3AED", // purple (matching primary)
      light: "#A78BFA",
      dark: "#6D28D9",
    },
    background: { 
      default: "#FFFFFF", 
      paper: "#FFFFFF" 
    },
    text: { 
      primary: "#1F2937", 
      secondary: "#6B7280" 
    },
    divider: "#E5E7EB",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily:
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { 
      fontWeight: 700,
      fontSize: "2.5rem",
      color: "#1F2937",
    },
    h2: { 
      fontWeight: 700,
      fontSize: "2rem",
      color: "#1F2937",
    },
    h3: { 
      fontWeight: 700,
      fontSize: "1.75rem",
      color: "#1F2937",
    },
    h4: { 
      fontWeight: 700,
      fontSize: "1.5rem",
      color: "#1F2937",
    },
    h5: { 
      fontWeight: 600,
      fontSize: "1.25rem",
      color: "#1F2937",
    },
    h6: { 
      fontWeight: 600,
      fontSize: "1rem",
      color: "#1F2937",
    },
    body1: {
      fontSize: "1rem",
      color: "#4B5563",
    },
    body2: {
      fontSize: "0.875rem",
      color: "#6B7280",
    },
    button: { 
      textTransform: "none", 
      fontWeight: 600,
      fontSize: "0.9375rem",
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        },
        elevation1: {
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        },
        elevation2: {
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { 
          borderRadius: 8,
          padding: "10px 24px",
          fontSize: "0.9375rem",
        },
        contained: {
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
          },
        },
        containedPrimary: {
          background: "#7C3AED",
          "&:hover": {
            background: "#6D28D9",
          },
        },
        containedSecondary: {
          background: "#7C3AED",
          "&:hover": {
            background: "#6D28D9",
          },
        },
        outlined: {
          borderColor: "#7C3AED",
          color: "#7C3AED",
          "&:hover": {
            borderColor: "#6D28D9",
            backgroundColor: "rgba(124, 58, 237, 0.04)",
          },
        },
        text: {
          color: "#7C3AED",
          "&:hover": {
            backgroundColor: "rgba(124, 58, 237, 0.04)",
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 8,
            backgroundColor: "#FFFFFF",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#7C3AED",
              borderWidth: 1,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#7C3AED",
              borderWidth: 2,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "#7C3AED",
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: "1px solid #E5E7EB",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          color: "#1F2937",
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: "1px solid #E5E7EB",
          color: "#1F2937",
          padding: "16px",
        },
        head: {
          fontWeight: 600,
          color: "#374151",
          backgroundColor: "#F9FAFB",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#7C3AED",
          },
        },
        input: {
          color: "#1F2937",
          fontSize: "0.9375rem",
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#1F2937",
          fontWeight: 500,
          fontSize: "0.9375rem",
          backgroundColor: "#FFFFFF",
          paddingLeft: "4px",
          paddingRight: "4px",
          "&.Mui-focused": {
            color: "#7C3AED",
            fontWeight: 600,
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          color: "#1F2937",
        },
      },
    },
  },
});
