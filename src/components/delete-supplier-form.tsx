"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { deleteOrder, deleteSupplier } from "@/lib/db";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export function DeleteSupplierForm() {
  const [supplier_id, setSupplier_id] = useState("");
  const [result, setResult] = useState<{
    status: "success" | "error";
    message: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const theResult = await deleteSupplier(supplier_id);
    setResult(theResult);
    setSupplier_id("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Delete Supplier</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="order_id">Supplier ID</Label>
              <Input
                id="supplier_id"
                value={supplier_id}
                onChange={(e) => setSupplier_id(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading
                </>
              ) : (
                "Delete Supplier"
              )}
            </Button>
          </div>
        </form>
        {result && (
          <Alert
            className={`mt-4 ${
              result.status === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            <AlertDescription>{result.message}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
