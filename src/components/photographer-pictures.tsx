"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { getPhotographerPictures } from "@/lib/db";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export function PhotographerPictures() {
  const [result, setResult] = useState<
    | {
        pictures: { description: string; price: string }[];
        status: "success";
      }
    | { message: string; status: "error" }
    | null
  >(null);

  const [formData, setFormData] = useState({
    photographerId: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    setIsLoading(true);
    e.preventDefault();
    const theResult = await getPhotographerPictures(+formData.photographerId);
    setIsLoading(false);
    setResult(theResult);
    setFormData({ photographerId: "" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Get Photographers Pictures</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-1.5">
              <Label htmlFor="order_id">Photographer ID</Label>
              <Input
                name="photographerId"
                id="photographerId"
                value={formData.photographerId}
                onChange={handleChange}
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
                "Find Photographers Pictures"
              )}
            </Button>
          </div>
        </form>
        {result?.status == "error" ? (
          <Alert
            className={`mt-4 ${
              false // result.status === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            <AlertDescription>{result.message}</AlertDescription>
          </Alert>
        ) : (
          <div className="container mx-auto p-4">
            <table className="w-full border-collapse overflow-hidden rounded-lg border-2 border-black">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 p-2 font-bold text-left first:rounded-tl-lg">
                    Description
                  </th>
                  <th className="border border-gray-300 p-2 font-bold text-left">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {result?.pictures.map((order, index) => (
                  <tr
                    key={index}
                    className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="border border-gray-300 p-2">
                      {order.description}
                    </td>
                    <td className="border border-gray-300 p-2">
                      ${order.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
