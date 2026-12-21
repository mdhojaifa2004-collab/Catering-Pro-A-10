import AdminRolesPage from "./AdminRolesPage";

// The view is a Client Component behind the real admin role gate. Opt out of
// instant-navigation validation because the gate intentionally blocks until hydrated.
export const instant = false;

export default function Page() {
  return <AdminRolesPage />;
}
