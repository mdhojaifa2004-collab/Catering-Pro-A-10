import AdminTransactionsPage from "./AdminTransactionsPage";

// The view is a Client Component behind the role gate. Opt out of instant-
// navigation validation because the gate intentionally blocks until hydrated.
export const instant = false;

export default function Page() {
  return <AdminTransactionsPage />;
}