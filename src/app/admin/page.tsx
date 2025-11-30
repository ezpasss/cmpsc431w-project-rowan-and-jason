"use client";
import { AdminInsertUser } from "@/components/admin-insert-user";
import { DeleteSupplierForm } from "@/components/delete-supplier-form";
import { DeleteOrderForm } from "@/components/delete-order-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { UpdateUserEmailForm } from "@/components/update-user-email";
import { PhotographerPictures } from "@/components/photographer-pictures";
import { useEffect, useState } from "react";
import { isAdmin } from "@/lib/db";

export default function AdminPage() {
  const [_isAdmin, _setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    isAdmin().then((data) => {
      _setIsAdmin(data);
      setIsLoading(false);
    });
  }, []);

  return isLoading ? (
    <>
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Loading...</h1>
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
      </div>
    </>
  ) : _isAdmin === false ? (
    <>
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">
              You are not logged in as an admin. Log in to access this page.
            </h1>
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
      </div>
    </>
  ) : (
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
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0 space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <AdminInsertUser />
              <UpdateUserEmailForm />
              <DeleteOrderForm />
              <DeleteSupplierForm />
              <PhotographerPictures />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
