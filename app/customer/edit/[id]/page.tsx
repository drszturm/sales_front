"use client";
import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  Alert,
} from "@mui/material";
import { Save, Cancel } from "@mui/icons-material";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

import { Customer, CustomerFormData } from "@/app/shared/types";

export default function EditCustomer() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [formData, setFormData] = useState<CustomerFormData>({
    name: "",
    cellphone: "",
    email: "",
    address: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      // In a real app, this would be an API call
      const mockCustomer: Customer = {
        id: parseInt(id),
        name: "David",
        cellphone: "5562993434010",
        email: "david@example.com",
        address: "123 Main St",
        notes: "Regular customer",
        create_at: "2025-11-10",
        update_at: "2025-11-10",
      };

      setFormData({
        name: mockCustomer.name,
        cellphone: mockCustomer.cellphone,
        email: mockCustomer.email,
        address: mockCustomer.address,
        notes: mockCustomer.notes,
      });
    } catch (err) {
      setError("Failed to fetch customer data");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value === "" ? null : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validate required fields
      if (!formData.name || !formData.cellphone) {
        setError("Name and cellphone are required");
        return;
      }

      // In a real app, this would be an API call
      console.log("Updating customer:", formData);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      router.push("/");
    } catch (err) {
      setError("Failed to update customer");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h4" component="h1">
          Edit Customer
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Cellphone"
            name="cellphone"
            value={formData.cellphone}
            onChange={handleChange}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email || ""}
            onChange={handleChange}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Address"
            name="address"
            value={formData.address || ""}
            onChange={handleChange}
            margin="normal"
            multiline
            rows={2}
          />
          <TextField
            fullWidth
            label="Notes"
            name="notes"
            value={formData.notes || ""}
            onChange={handleChange}
            margin="normal"
            multiline
            rows={3}
          />

          <Box
            sx={{ mt: 3, display: "flex", gap: 2, justifyContent: "flex-end" }}
          >
            <Button
              variant="outlined"
              component={Link}
              href="/"
              startIcon={<Cancel />}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<Save />}
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Customer"}
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
}
