"use client";
import React, { createContext, useContext, useReducer, useEffect } from "react";

import {
  customerService,
  PaginatedResponse,
} from "../services/customerService";
import { Customer } from "../shared/types";

interface CustomerState {
  customers: Customer[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } | null;
}

type CustomerAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | {
      type: "SET_CUSTOMERS";
      payload: {
        customers: Customer[];
        pagination: CustomerState["pagination"];
      };
    }
  | { type: "ADD_CUSTOMER"; payload: Customer }
  | { type: "UPDATE_CUSTOMER"; payload: Customer }
  | { type: "DELETE_CUSTOMER"; payload: number };

interface CustomerContextType extends CustomerState {
  addCustomer: (customerData: CustomerFormData) => Promise<void>;
  updateCustomer: (id: number, customerData: CustomerFormData) => Promise<void>;
  deleteCustomer: (id: number) => Promise<void>;
  fetchCustomers: (page?: number, limit?: number) => Promise<void>;
  searchCustomers: (
    query: string,
    page?: number,
    limit?: number
  ) => Promise<void>;
  getCustomer: (id: number) => Promise<Customer>;
  clearError: () => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(
  undefined
);

// Initial state
const initialState: CustomerState = {
  customers: [],
  loading: false,
  error: null,
  pagination: null,
};

// Reducer
function customerReducer(
  state: CustomerState,
  action: CustomerAction
): CustomerState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_CUSTOMERS":
      return {
        ...state,
        customers: action.payload.customers,
        pagination: action.payload.pagination,
      };
    case "ADD_CUSTOMER":
      return {
        ...state,
        customers: [...state.customers, action.payload],
      };
    case "UPDATE_CUSTOMER":
      return {
        ...state,
        customers: state.customers.map((customer) =>
          customer.id === action.payload.id ? action.payload : customer
        ),
      };
    case "DELETE_CUSTOMER":
      return {
        ...state,
        customers: state.customers.filter(
          (customer) => customer.id !== action.payload
        ),
      };
    default:
      return state;
  }
}

// Provider Component
export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(customerReducer, initialState);

  const setLoading = (loading: boolean) => {
    dispatch({ type: "SET_LOADING", payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: "SET_ERROR", payload: error });
  };

  const clearError = () => {
    dispatch({ type: "SET_ERROR", payload: null });
  };

  const fetchCustomers = async (page: number = 1, limit: number = 10) => {
    try {
      setLoading(true);
      setError(null);
      const response: PaginatedResponse<Customer> =
        await customerService.getCustomers(page, limit);
      dispatch({
        type: "SET_CUSTOMERS",
        payload: {
          customers: response.data,
          pagination: response.pagination,
        },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch customers";
      setError(errorMessage);
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchCustomers = async (
    query: string,
    page: number = 1,
    limit: number = 10
  ) => {
    try {
      setLoading(true);
      setError(null);
      const response: PaginatedResponse<Customer> =
        await customerService.searchCustomers(query, page, limit);
      dispatch({
        type: "SET_CUSTOMERS",
        payload: {
          customers: response.data,
          pagination: response.pagination,
        },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to search customers";
      setError(errorMessage);
      console.error("Error searching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const getCustomer = async (id: number): Promise<Customer> => {
    try {
      setLoading(true);
      setError(null);
      const customer = await customerService.getCustomerById(id);
      return customer;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch customer";
      setError(errorMessage);
      console.error("Error fetching customer:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addCustomer = async (customerData: CustomerFormData) => {
    try {
      setLoading(true);
      setError(null);
      const newCustomer = await customerService.createCustomer(customerData);
      dispatch({ type: "ADD_CUSTOMER", payload: newCustomer });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create customer";
      setError(errorMessage);
      console.error("Error creating customer:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async (id: number, customerData: CustomerFormData) => {
    try {
      setLoading(true);
      setError(null);
      const updatedCustomer = await customerService.updateCustomer(
        id,
        customerData
      );
      dispatch({ type: "UPDATE_CUSTOMER", payload: updatedCustomer });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update customer";
      setError(errorMessage);
      console.error("Error updating customer:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteCustomer = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await customerService.deleteCustomer(id);
      dispatch({ type: "DELETE_CUSTOMER", payload: id });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete customer";
      setError(errorMessage);
      console.error("Error deleting customer:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Load customers on mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const value: CustomerContextType = {
    ...state,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    fetchCustomers,
    searchCustomers,
    getCustomer,
    clearError,
  };

  return (
    <CustomerContext.Provider value={value}>
      {children}
    </CustomerContext.Provider>
  );
}

// Hook to use the customer context
export function useCustomer() {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error("useCustomer must be used within a CustomerProvider");
  }
  return context;
}
