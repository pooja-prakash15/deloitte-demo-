import { Alert, Button, Link, MenuItem, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useAuth } from "../../state/AuthContext";
import { FormTextField } from "../components/FormTextField";
import { useNavigate } from "react-router-dom";

type Role = "ADMIN" | "CUSTOMER";

export function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("CUSTOMER");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(name, email, password, role);
      nav("/", { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <Stack spacing={3}>
        <Stack spacing={1}>
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 700,
              color: "#1F2937",
            }}
          >
            Create account
          </Typography>
          <Typography 
            sx={{ 
              color: "#6B7280",
              fontSize: "0.9375rem",
            }}
          >
            For demo, you can create an Admin or Customer.
          </Typography>
        </Stack>

        {error ? (
          <Alert 
            severity="error"
            sx={{
              borderRadius: 2,
              backgroundColor: "#FEF2F2",
              color: "#991B1B",
              border: "1px solid #FEE2E2",
            }}
          >
            {error}
          </Alert>
        ) : null}

        <FormTextField 
          label="Full name" 
          value={name} 
          onChange={(e) => setName(e.target.value)}
          required
        />
        <FormTextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <FormTextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText="Minimum 6 characters"
          required
        />
        <FormTextField
          label="Role"
          select
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
        >
          <MenuItem value="CUSTOMER">Customer</MenuItem>
          <MenuItem value="ADMIN">Admin</MenuItem>
        </FormTextField>

        <Button
          type="submit"
          size="large"
          variant="contained"
          disabled={loading}
          sx={{
            py: 1.5,
            fontSize: "0.9375rem",
            fontWeight: 600,
          }}
        >
          {loading ? "Creating..." : "Create account"}
        </Button>

        <Typography 
          sx={{ 
            color: "#6B7280",
            fontSize: "0.875rem",
            textAlign: "center",
          }}
        >
          Already have an account?{" "}
          <Link 
            href="/login" 
            underline="hover" 
            sx={{ 
              color: "#7C3AED",
              fontWeight: 600,
              "&:hover": {
                color: "#6D28D9",
              },
            }}
          >
            Sign in
          </Link>
        </Typography>
      </Stack>
    </form>
  );
}