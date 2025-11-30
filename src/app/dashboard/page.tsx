"use client";
import { Suspense } from "react";
import { MetricCard } from "@/components/metric-card";
import { TotalSalesInLastTenDaysChart } from "@/components/user-growth-chart";
import { Button } from "@/components/ui/button";
import { DailyPictureChart } from "@/components/daily-pics-chart";
import { useState, useEffect } from "react";
import {
  getTotalUsers,
  getTotalRevenue,
  getAvgOrder,
  getOrderRevenuePercent,
  getDailyPictureData,
  getTotalSalesInLastTenDays,
  isAdmin,
} from "@/lib/db";
import Link from "next/link";
import { UnaccreditedPictures } from "@/components/unaccredited-pictures";
import { DailyPictureData, TotalSalesInLastTenDaysData } from "../../../types";
import { OrderTotals } from "@/components/order-totals";

function TotalUsersCard() {
  const [userCount, setUserCount] = useState("Loading...");
  useEffect(() => {
    getTotalUsers().then((data) => {
      setUserCount(data.userCount.toLocaleString());
    });
  }, []);
  return <MetricCard title="Total Users" value={userCount} />;
}

function TotalRevenueCard() {
  const [totRev, setTotRev] = useState("Loading...");
  useEffect(() => {
    getTotalRevenue().then((data) => {
      setTotRev("$" + data.tot_rev.toLocaleString());
    });
  }, []);
  return <MetricCard title="Total Revenue" value={totRev} />;
}

function AverageOrderCard() {
  const [avgOrder, setAvgOrder] = useState("Loading...");
  useEffect(() => {
    getAvgOrder().then((data) => {
      setAvgOrder("$" + (+data.avg_order).toFixed(2));
    });
  }, []);
  return <MetricCard title="Avg. Order Value" value={avgOrder} />;
}

function OrderRevPercentCard() {
  const [orderRevPercent, setOrderRevPercent] = useState("Loading...");
  useEffect(() => {
    getOrderRevenuePercent().then((data) => {
      setOrderRevPercent((+data.pic_rev_percent * 100).toFixed(2) + "%");
    });
  }, []);
  return (
    <MetricCard
      title="Percent of Revenue From Pictures"
      value={orderRevPercent}
    />
  );
}

function TotalSalesInLastTenDaysChartWrapper() {
  const [data, setData] = useState<TotalSalesInLastTenDaysData>([]);

  useEffect(() => {
    getTotalSalesInLastTenDays().then((data) => {
      console.log(data);
      setData(data);
    });
  }, []);

  return <TotalSalesInLastTenDaysChart data={data} />;
}

function DailyPictureChartWrapper() {
  const [data, setData] = useState<DailyPictureData[]>([]);

  useEffect(() => {
    getDailyPictureData().then((data) => {
      setData(data);
    });
  }, []);

  return <DailyPictureChart data={data} />;
}

export default function DashboardPage() {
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
          <h1 className="text-3xl font-bold text-gray-900">
            Analytics Dashboard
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
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="grid gap-6 mb-8 md:grid-cols-2 xl:grid-cols-4">
              <Suspense
                fallback={<MetricCard title="Total Users" value="Loading..." />}
              >
                <TotalUsersCard />
              </Suspense>
              <Suspense
                fallback={
                  <MetricCard title="Total Revenue" value="Loading..." />
                }
              >
                <TotalRevenueCard />
              </Suspense>
              <Suspense
                fallback={
                  <MetricCard title="Avg. Order Value" value="Loading..." />
                }
              >
                <AverageOrderCard />
              </Suspense>
              <Suspense
                fallback={
                  <MetricCard
                    title="Percent of Revenue From Pictures"
                    value="Loading..."
                  />
                }
              >
                <OrderRevPercentCard />
              </Suspense>
            </div>
            <div className="grid gap-6 mb-8 md:grid-cols-2">
              <Suspense
                fallback={
                  <div className="h-[400px] bg-white rounded-lg shadow animate-pulse" />
                }
              >
                <TotalSalesInLastTenDaysChartWrapper />
              </Suspense>
              <Suspense
                fallback={
                  <div className="h-[400px] bg-white rounded-lg shadow animate-pulse" />
                }
              >
                <DailyPictureChartWrapper />
              </Suspense>
            </div>
            <div className="grid gap-6 mb-8 md:grid-cols-2">
              <UnaccreditedPictures />
              <OrderTotals />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
