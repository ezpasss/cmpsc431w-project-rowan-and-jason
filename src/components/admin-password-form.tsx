"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export function AdminPasswordForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    status: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    const doThis: () => void = await Promise.race([
      new Promise((resolve) =>
        setTimeout(() => {
          resolve(() => {
            setIsLoading(false);
            setResult({
              status: "error",
              message: "API timed out, try again!",
            });
          });
        }, 5000)
      ) as Promise<() => void>,
      (async () => {
        let data = await fetch("http://localhost:3929/login", {
          body: JSON.stringify({ email, password }),
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (data.status === 200) {
          const { token, message } = await data.json();
          return () => {
            setIsLoading(false);
            localStorage.setItem("token", token);
            setResult({
              status: "success",
              message,
            });
          };
        } else if (data.status === 401) {
          return () => {
            setIsLoading(false);
            setResult({
              status: "error",
              message: "Invalid password",
            });
          };
        } else {
          return () => {
            setIsLoading(false);
            setResult({
              status: "error",
              message: "Unexpected API Status, try again!",
            });
          };
        }
      })(),
    ]);

    doThis();

    // Reset login fields
    setEmail("");
    setPassword("");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading
              </>
            ) : (
              "Login"
            )}
          </Button>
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
