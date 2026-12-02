import { useSyncExternalStore } from "react";
import { CUSTOMERS, type Customer } from "./data";

/** Tiny shared store so a deletion is visible on every page (and survives navigation). */
let customers: Customer[] = CUSTOMERS;
const listeners = new Set<() => void>();

const setCustomers = (next: Customer[]) => {
  customers = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useCustomers = () => useSyncExternalStore(subscribe, () => customers);

export const deleteCustomer = (id: string) => setCustomers(customers.filter((customer) => customer.id !== id));

/** Puts a deleted customer back at its original position. */
export const restoreCustomer = (customer: Customer) =>
  setCustomers(CUSTOMERS.filter((item) => item.id === customer.id || customers.some(({ id }) => id === item.id)));
