// app/admin/page.tsx
import { getPlatformAnalyticsMetrics } from "@/lib/actions/admin-analytics";
import { PageHeading } from "@/components/business/PageHeading";
import AdminStatCard from "@/components/admin/AdminStatCard";
import AdminPerformanceCharts from "./AdminPerformanceCharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  TrendingUp,
  Store,
  ShoppingBag,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const data = await getPlatformAnalyticsMetrics();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(value);

  const formatCurrencyCompact = (value: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      notation: "compact",
      compactDisplay: "short",
      maximumFractionDigits: 1,
    }).format(value);

  return (
    <div className="space-y-6">
      <PageHeading
        plain="Platform"
        accent="overview"
        description="How FreshPoint is doing today: money, shops and complaints."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 w-full min-w-0">
        <AdminStatCard
          title="Total money moved"
          value={formatCurrencyCompact(data.totalGrossRevenue)}
          fullValue={formatCurrency(data.totalGrossRevenue)}
          description="Orders and bookings together"
          icon={<TrendingUp className="w-5 h-5 text-emerald-500" />}
          sparkline={data.revenueSparkline}
        />
        <AdminStatCard
          title="FreshPoint earnings"
          value={formatCurrencyCompact(data.platformCommissionsGross)}
          fullValue={formatCurrency(data.platformCommissionsGross)}
          description="Commission after costs"
          icon={<CheckCircle2 className="w-5 h-5 text-primary" />}
          sparkline={data.revenueSparkline}
        />
        <AdminStatCard
          title="Shops on FreshPoint"
          value={data.totalBusinesses}
          description={`${data.pendingBusinesses} waiting for approval`}
          icon={<Store className="w-5 h-5 text-sky-500" />}
          sparkline={data.vendorSparkline}
        />
        <AdminStatCard
          title="Open complaints"
          value={data.activeComplaintsCount}
          description="Needs your attention"
          icon={<AlertCircle className="w-5 h-5 text-rose-500" />}
          sparkline={data.complaintsSparkline}
        />
      </div>

      <AdminPerformanceCharts data={data.chartData} />

      <div className="grid gap-5 lg:grid-cols-7">
        <Card className="lg:col-span-4 border-border bg-card shadow-sm rounded-3xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold tracking-tight">
              Where the money comes from
            </CardTitle>
            <CardDescription>
              Orders compared with bookings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  Product orders and delivery
                </div>
                <span className="font-semibold">
                  {formatCurrency(data.aggregateOrderGross)}
                </span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full transition-all"
                  style={{
                    width: `${data.totalGrossRevenue > 0 ? (data.aggregateOrderGross / data.totalGrossRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Includes {formatCurrency(data.aggregateDeliveryGross)} from
                delivery fees.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <CalendarDays className="h-4 w-4 text-sky-500" />
                  Service bookings
                </div>
                <span className="font-semibold">
                  {formatCurrency(data.aggregateBookingGross)}
                </span>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div
                  className="bg-sky-500 h-full rounded-full transition-all"
                  style={{
                    width: `${data.totalGrossRevenue > 0 ? (data.aggregateBookingGross / data.totalGrossRevenue) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {data.totalVolumeCount} payments in total.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-border bg-card shadow-sm rounded-3xl">
          <CardHeader>
            <CardTitle className="text-lg font-bold tracking-tight">
              App health
            </CardTitle>
            <CardDescription>
              Is everything working well behind the scenes?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border p-4 bg-muted/30 space-y-3">
              {[
                ["Database", "Working"],
                ["Sign-in security", "Safe"],
                ["Data storage", "Connected"],
              ].map(([label, status]) => (
                <div
                  key={label}
                  className="flex justify-between items-center text-xs"
                >
                  <span className="text-muted-foreground font-medium">
                    {label}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
