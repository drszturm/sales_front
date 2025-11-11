import { Customer, CustomerFormData } from "../shared/types";
import api from "./api";

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class CustomerService {
  // Get all customers with optional pagination
  async getCustomers(
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResponse<Customer>> {
    try {
      const response = await api.get<PaginatedResponse<Customer>>(
        "/customers",
        {
          params: { page, limit },
        }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get customer by ID
  async getCustomerById(id: number): Promise<Customer> {
    try {
      const response = await api.get<ApiResponse<Customer>>(`/customers/${id}`);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Create new customer
  async createCustomer(customerData: CustomerFormData): Promise<Customer> {
    try {
      const response = await api.post<ApiResponse<Customer>>(
        "/customers",
        customerData
      );
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Update customer
  async updateCustomer(
    id: number,
    customerData: CustomerFormData
  ): Promise<Customer> {
    try {
      const response = await api.put<ApiResponse<Customer>>(
        `/customers/${id}`,
        customerData
      );
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Delete customer
  async deleteCustomer(id: number): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/customers/${id}`);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Search customers
  async searchCustomers(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResponse<Customer>> {
    try {
      const response = await api.get<PaginatedResponse<Customer>>(
        "/customers/search",
        {
          params: { q: query, page, limit },
        }
      );
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Bulk operations (optional)
  async bulkDeleteCustomers(ids: number[]): Promise<void> {
    try {
      await api.post<ApiResponse<void>>("/customers/bulk-delete", { ids });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Handle API errors
  private handleError(error: any): Error {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      const message = data?.message || `Request failed with status ${status}`;
      return new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      return new Error("Network error: Unable to connect to server");
    } else {
      // Something else happened
      return new Error(error.message || "An unexpected error occurred");
    }
  }
}

// Create singleton instance
export const customerService = new CustomerService();
export default customerService;
