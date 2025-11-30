"use client";

import { useState, useEffect } from "react";
import { getOrderTotals } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export function OrderTotals() {
    const [orders, setOrders] = useState<{ order_id: string; email: string; total_price: string }[]>([]);
    const [msg, setMsg] = useState("");
  
    useEffect(() => {
        async function fetchOrderTotals() {
          const result = await getOrderTotals();
          if ("message" in result) {
            // If the API response contains an error message
            setMsg(result.message);
          } else {
            // If the API response contains orders
            setOrders(result.orders);
          }
        }
    
        fetchOrderTotals();
      }, []);

    return (
        <Card>
            {msg.length > 0 ? (
          <CardHeader>
            <CardTitle>{msg}</CardTitle>
          </CardHeader>
        ) : (
            <>
            <CardHeader>
              <CardTitle>Top 10 Orders</CardTitle>
            </CardHeader>
            <CardContent>
      <div className="container mx-auto p-4">
            <table className="w-full border-collapse overflow-hidden rounded-lg border-2 border-black">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 p-2 font-bold text-left first:rounded-tl-lg">Order ID</th>
              <th className="border border-gray-300 p-2 font-bold text-left">User Email</th>
              <th className="border border-gray-300 p-2 font-bold text-left last:rounded-tr-lg">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => (
              <tr key={order.order_id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="border border-gray-300 p-2">{order.order_id}</td>
                <td className="border border-gray-300 p-2">{order.email}</td>
                <td className="border border-gray-300 p-2">${order.total_price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </CardContent>
      </>
      )}
      </Card>
    )
  }