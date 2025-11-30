"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DailyPictureData } from "../../types";

export function DailyPictureChart({ data }: { data: DailyPictureData[] }) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Pictures Taken per Day of Week</CardTitle>
      </CardHeader>
      <CardContent className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day_of_week" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="total_pictures"
              name="Total Pictures"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
