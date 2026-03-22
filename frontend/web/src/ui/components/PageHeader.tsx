import { Box, Stack, Typography } from "@mui/material";

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <Stack 
      direction={{ xs: "column", md: "row" }} 
      spacing={2} 
      alignItems={{ md: "center" }}
      sx={{ mb: 4 }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography 
          variant="h4"
          sx={{
            fontWeight: 700,
            color: "#1F2937",
            mb: subtitle ? 0.5 : 0,
          }}
        >
          {title}
        </Typography>
        {subtitle ? (
          <Typography 
            sx={{ 
              color: "#6B7280",
              fontSize: "0.9375rem",
            }}
          >
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {right}
    </Stack>
  );
}