// Admin Dashboard API
import { NextRequest, NextResponse } from 'next/server';
import {
  getDashboardKPIs,
  getDashboardCharts,
  getRecentOrders,
  getLowStockAlerts,
  getSalesSummary,
} from '@/services/dashboard/supabase';

// Helper to get date range from period string
function getDateRange(period: string): { dateFrom: string; dateTo: string; groupBy: 'day' | 'week' | 'month' } {
  const now = new Date();
  const dateTo = now.toISOString();
  let dateFrom: string;
  let groupBy: 'day' | 'week' | 'month' = 'day';

  switch (period) {
    case 'today':
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      break;
    case 'this_week':
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      dateFrom = startOfWeek.toISOString();
      break;
    case 'this_month':
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      groupBy = 'day';
      break;
    case 'this_year':
      dateFrom = new Date(now.getFullYear(), 0, 1).toISOString();
      groupBy = 'month';
      break;
    default:
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).toISOString();
  }

  return { dateFrom, dateTo, groupBy };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'kpis':
        const kpis = await getDashboardKPIs();
        return NextResponse.json({ success: true, data: kpis });

      case 'charts':
        const chartPeriod = searchParams.get('period') || 'this_week';
        const { dateFrom, dateTo, groupBy } = getDateRange(chartPeriod);
        const charts = await getDashboardCharts(dateFrom, dateTo, groupBy);
        return NextResponse.json({ success: true, data: charts });

      case 'recent_orders':
        const limit = parseInt(searchParams.get('limit') || '10');
        const recentOrders = await getRecentOrders(limit);
        return NextResponse.json({ success: true, data: recentOrders });

      case 'low_stock':
        const lowStockLimit = parseInt(searchParams.get('limit') || '10');
        const lowStock = await getLowStockAlerts(lowStockLimit);
        return NextResponse.json({ success: true, data: lowStock });

      case 'sales_summary':
        const summaryPeriod = searchParams.get('period') || 'month';
        const validPeriods = ['today', 'week', 'month', 'year'] as const;
        const period = validPeriods.includes(summaryPeriod as any) 
          ? summaryPeriod as 'today' | 'week' | 'month' | 'year'
          : 'month';
        const salesSummary = await getSalesSummary(period);
        return NextResponse.json({ success: true, data: salesSummary });

      default:
        // Return all dashboard data
        const defaultRange = getDateRange('this_week');
        const [dashKpis, dashCharts, dashRecentOrders, dashLowStock] = await Promise.all([
          getDashboardKPIs(),
          getDashboardCharts(defaultRange.dateFrom, defaultRange.dateTo, defaultRange.groupBy),
          getRecentOrders(5),
          getLowStockAlerts(10),
        ]);

        return NextResponse.json({
          success: true,
          data: {
            kpis: dashKpis,
            charts: dashCharts,
            recentOrders: dashRecentOrders,
            lowStock: dashLowStock,
          },
        });
    }
  } catch (error: any) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
