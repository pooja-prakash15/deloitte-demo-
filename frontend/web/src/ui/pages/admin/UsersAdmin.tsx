import {
  Alert,
  Chip,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useAuth } from "../../../state/AuthContext";
import { AUTH_BASE_URL } from "../../../config";
import { PageHeader } from "../../components/PageHeader";
import { FormTextField } from "../../components/FormTextField";

type UserRow = { id: number; name: string; email: string; role: "ADMIN" | "CUSTOMER"; status: "ACTIVE" | "BLOCKED" };

export function UsersAdmin() {
  const { authHttp } = useAuth();
  const [rows, setRows] = useState<UserRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await authHttp.get(`${AUTH_BASE_URL}/api/users`);
    setRows(res.data);
  }

  useEffect(() => {
    load().catch(() => setError("Failed to load users"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateUser(id: number, patch: Partial<Pick<UserRow, "role" | "status">>) {
    setError(null);
    try {
      await authHttp.put(`${AUTH_BASE_URL}/api/users/${id}`, patch);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Failed to update user");
    }
  }

  return (
    <Stack spacing={4}>
      <PageHeader title="Users" subtitle="Admin: manage user roles and status." />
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

      <Paper 
        sx={{ 
          border: "1px solid #E5E7EB", 
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
          borderRadius: 3,
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#F9FAFB" }}>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                ID
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Name
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Email
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Role
              </TableCell>
              <TableCell 
                sx={{ 
                  fontWeight: 600, 
                  color: "#374151",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                Status
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((u) => (
              <TableRow 
                key={u.id} 
                hover
                sx={{
                  "&:hover": {
                    backgroundColor: "#F9FAFB",
                  },
                }}
              >
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {u.id}
                </TableCell>
                <TableCell sx={{ color: "#1F2937", borderBottom: "1px solid #E5E7EB" }}>
                  {u.name}
                </TableCell>
                <TableCell sx={{ color: "#6B7280", borderBottom: "1px solid #E5E7EB" }}>
                  {u.email}
                </TableCell>
                <TableCell sx={{ width: 220, borderBottom: "1px solid #E5E7EB" }}>
                  <FormTextField
                    label="Role"
                    select
                    value={u.role}
                    onChange={(e) => updateUser(u.id, { role: e.target.value as UserRow["role"] })}
                    size="small"
                  >
                    <MenuItem value="CUSTOMER">CUSTOMER</MenuItem>
                    <MenuItem value="ADMIN">ADMIN</MenuItem>
                  </FormTextField>
                </TableCell>
                <TableCell sx={{ width: 220, borderBottom: "1px solid #E5E7EB" }}>
                  <FormTextField
                    label="Status"
                    select
                    value={u.status}
                    onChange={(e) => updateUser(u.id, { status: e.target.value as UserRow["status"] })}
                    size="small"
                  >
                    <MenuItem value="ACTIVE">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip size="small" color="success" label="ACTIVE" />
                        <Typography>ACTIVE</Typography>
                      </Stack>
                    </MenuItem>
                    <MenuItem value="BLOCKED">
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip size="small" color="error" label="BLOCKED" />
                        <Typography>BLOCKED</Typography>
                      </Stack>
                    </MenuItem>
                  </FormTextField>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}