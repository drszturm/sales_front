export interface Customer {
  id: number;
  name: string;
  cellphone: string;
  email: string | null;
  address: string | null;
  notes: string | null;
  create_at: string;
  update_at: string;
}

export type CustomerFormData = Omit<Customer, "id" | "create_at" | "update_at">;
