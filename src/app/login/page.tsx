import { AdminPasswordForm } from "@/components/admin-password-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
          <Link href="/">
              <Button variant="outline">Home</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">Company Statistics</Button>
            </Link>
            <Link href="/admin">
            <Button variant="outline">Administrator Actions</Button>
          </Link>
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
          </div>
        </div>
      </header>
      <main>
        <div className="max-w-2xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 space-y-6">
              <AdminPasswordForm />
          </div>
        </div>
      </main>
    </div>
  );
}