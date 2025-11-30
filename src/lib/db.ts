import { DailyPictureData, TotalSalesInLastTenDaysData } from "../../types";

export async function getUserGrowth() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return [
    { date: "2023-01-01", users: 100 },
    { date: "2023-02-01", users: 200 },
    { date: "2023-03-01", users: 300 },
    { date: "2023-04-01", users: 450 },
    { date: "2023-05-01", users: 600 },
    { date: "2023-06-01", users: 800 },
  ];
}

export async function getMonthlyRevenue() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return [
    { month: "Jan", revenue: 10000 },
    { month: "Feb", revenue: 20000 },
    { month: "Mar", revenue: 15000 },
    { month: "Apr", revenue: 25000 },
    { month: "May", revenue: 30000 },
    { month: "Jun", revenue: 40000 },
  ];
}

export async function getTotalUsersTrend() {
  await new Promise((resolve) => setTimeout(resolve, 100));
  return { value: 12.5, isPositive: true };
}

export async function getTotalRevenueTrend() {
  await new Promise((resolve) => setTimeout(resolve, 100));
  return { value: 8.3, isPositive: true };
}

export async function getTotalUsers(): Promise<{ userCount: number }> {
  const json = await (
    await fetch("http://localhost:3929/dashboard/tot_user", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function getTotalRevenue(): Promise<{ tot_rev: number }> {
  const json = await (
    await fetch("http://localhost:3929/dashboard/tot_rev", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function getAvgOrder(): Promise<{ avg_order: number }> {
  const json = await (
    await fetch("http://localhost:3929/dashboard/avg_order", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function getOrderRevenuePercent(): Promise<{
  pic_rev_percent: number;
}> {
  const json = await (
    await fetch("http://localhost:3929/dashboard/pic_rev_percent", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function getUnaccreditedPictures(): Promise<
  | {
      pictures: { picture_id: string }[];
    }
  | { message: string }
> {
  const json = await (
    await fetch("http://localhost:3929/pictures/unaccredited", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function deleteOrder(orderId: string): Promise<{
  status: "success" | "error";
  message: string;
}> {
  return await (
    await fetch("http://localhost:3929/orders/delete", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
        orderId,
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
}

export async function deleteSupplier(supplier_id: string): Promise<{
  status: "success" | "error";
  message: string;
}> {
  return await (
    await fetch("http://localhost:3929/supplier/delete", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
        supplier_id,
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
}

export async function updateUserEmail(
  user_id: string,
  email: string
): Promise<{
  status: "success" | "error";
  message: string;
}> {
  return await (
    await fetch("http://localhost:3929/user/update_email", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
        user_id,
        email,
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
}

export async function getOrderTotals(): Promise<
  | {
      orders: { order_id: string; email: string; total_price: string }[];
    }
  | { message: string }
> {
  const json = await (
    await fetch("http://localhost:3929/orders/order_tots", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function getPhotographerPictures(photographer_id: number): Promise<
  | {
      pictures: { description: string; price: string }[];
      status: "success";
    }
  | { message: string; status: "error" }
> {
  const json = await (
    await fetch("http://localhost:3929/photographers/pictures", {
      body: JSON.stringify({
        token: localStorage.getItem("token"),
        photographer_id,
      }),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
  ).json();
  return json;
}

export async function getDailyPictureData(): Promise<DailyPictureData[]> {
  const fetched = await fetch("http://localhost:3929/dailypicturedata");
  const asJson = await fetched.json();
  return asJson;
}

export async function getTotalSalesInLastTenDays(): Promise<TotalSalesInLastTenDaysData> {
  const fetched = await fetch("http://localhost:3929/totalsalesinlast10days", {
    body: JSON.stringify({
      token: localStorage.getItem("token"),
    }),
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const asJson = await fetched.json();
  return asJson;
}

export async function isAdmin(): Promise<boolean> {
  const fetched = await fetch("http://localhost:3929/isadmin", {
    body: JSON.stringify({
      token: localStorage.getItem("token"),
    }),
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const asJson = await fetched.json();
  return asJson.isAdmin;
}
