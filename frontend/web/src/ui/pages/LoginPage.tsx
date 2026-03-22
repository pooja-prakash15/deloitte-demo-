import { Alert, Button, Link, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useAuth } from "../../state/AuthContext";
import { FormTextField } from "../components/FormTextField";
import { useNavigate } from "react-router-dom";

export function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      nav("/", { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Login failed");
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
            Sign in
          </Typography>
          <Typography 
            sx={{ 
              color: "#6B7280",
              fontSize: "0.9375rem",
            }}
          >
            Use your Purple Event Zen account to continue.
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
          required
        />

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
          {loading ? "Signing in..." : "Sign in"}
        </Button>

        <Typography 
          sx={{ 
            color: "#6B7280",
            fontSize: "0.875rem",
            textAlign: "center",
          }}
        >
          New here?{" "}
          <Link 
            href="/register" 
            underline="hover" 
            sx={{ 
              color: "#7C3AED",
              fontWeight: 600,
              "&:hover": {
                color: "#6D28D9",
              },
            }}
          >
            Create an account
          </Link>
        </Typography>
      </Stack>
    </form>
  );
}