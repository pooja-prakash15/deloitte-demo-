import { Box, Container, Paper, Stack, Typography } from "@mui/material";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
        backgroundImage: "linear-gradient(180deg, #F9FAFB 0%, #FFFFFF 100%)",
      }}
    >
      <Container maxWidth="sm">
        <Paper 
          elevation={0} 
          sx={{ 
            p: 5, 
            border: "1px solid #E5E7EB",
            borderRadius: 3,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
          }}
        >
          <Stack spacing={1} sx={{ mb: 4 }}>
            <Typography 
              variant="h3"
              sx={{
                fontFamily: "'Righteous', cursive",
                fontWeight: 400,
                fontSize: "2.5rem",
                background: "linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.02em",
                textShadow: "0 2px 10px rgba(124, 58, 237, 0.2)",
              }}
            >
              Purple Event Zen
            </Typography>
            <Typography 
              sx={{ 
                color: "#6B7280",
                fontSize: "1rem",
              }}
            >
              Schedule events, manage bookings, and engage attendees.
            </Typography>
          </Stack>
          {children}
        </Paper>
      </Container>
    </Box>
  );
}