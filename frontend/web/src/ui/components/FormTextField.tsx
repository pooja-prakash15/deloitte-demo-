import { TextField } from "@mui/material";
import type { TextFieldProps } from "@mui/material";

export function FormTextField(props: TextFieldProps) {
  return (
    <TextField
      fullWidth
      variant="outlined"
      InputLabelProps={{ sx: { color: "rgba(238,242,255,0.75)" } }}
      InputProps={{
        sx: {
          borderRadius: 2,
          backgroundColor: "rgba(255,255,255,0.04)",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255,255,255,0.15)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255,255,255,0.28)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(99,102,241,0.8)",
          },
        },
      }}
      {...props}
    />
  );
}

