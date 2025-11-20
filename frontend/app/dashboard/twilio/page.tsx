'use client';

import { useState, useMemo } from 'react';
import { Calendar, TrendingUp, TrendingDown, MessageSquare, AlertCircle, XCircle, CheckCircle, BarChart3, Table as TableIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useTwilioMessages } from '@/hooks/useTwilioMessages';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { format, subDays, startOfDay, endOfDay, parseISO, isWithinInterval, isValid } from 'date-fns';

type ViewMode = 'chart' | 'table';

export default function TwilioDashboardPage() {
  const [startDate, setStartDate] = useState(
    format(subDays(new Date(), 7), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [viewMode, setViewMode] = useState<ViewMode>('chart');

  const { messages, loading, error, refresh } = useTwilioMessages({
    start_date: `${startDate}T00:00:00Z`,
    end_date: `${endDate}T23:59:59Z`,
    limit: 1000,
  });

  // Process messages into time-series data
  const timeSeriesData = useMemo(() => {
    const hourlyData: Record<string, { date: string; outbound: number; inbound: number }> = {};

    messages.forEach((msg) => {
      if (!msg.date) return;
      
      const date = parseISO(msg.date);
      if (!isValid(date)) return;

      const hourKey = format(date, 'yyyy-MM-dd HH:00');

      if (!hourlyData[hourKey]) {
        hourlyData[hourKey] = {
          date: format(date, 'MMM dd HH:mm'),
          outbound: 0,
          inbound: 0,
        };
      }

      if (msg.direction === 'outbound') {
        hourlyData[hourKey].outbound++;
      } else {
        hourlyData[hourKey].inbound++;
      }
    });

    return Object.values(hourlyData).sort((a, b) => {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  }, [messages]);

  // Calculate statistics
  const stats = useMemo(() => {
    const outbound = messages.filter((m) => m.direction === 'outbound');
    const inbound = messages.filter((m) => m.direction === 'inbound');
    const delivered = outbound.filter((m) => m.status === 'delivered');
    const failed = outbound.filter((m) => m.status === 'failed' || m.status === 'undelivered');
    const optOuts = messages.filter((m) => m.body?.toUpperCase().includes('STOP'));

    const today = new Date();
    const todayStart = startOfDay(today);
    const todayEnd = endOfDay(today);

    const todayOutbound = outbound.filter((m) => {
      if (!m.date) return false;
      const msgDate = parseISO(m.date);
      if (!isValid(msgDate)) return false;
      return isWithinInterval(msgDate, { start: todayStart, end: todayEnd });
    });

    const todayInbound = inbound.filter((m) => {
      if (!m.date) return false;
      const msgDate = parseISO(m.date);
      if (!isValid(msgDate)) return false;
      return isWithinInterval(msgDate, { start: todayStart, end: todayEnd });
    });

    const deliveryRate = outbound.length > 0 ? (delivered.length / outbound.length) * 100 : 0;
    const errorRate = outbound.length > 0 ? (failed.length / outbound.length) * 100 : 0;
    const incomingSuccessRate = inbound.length > 0 ? 100 : 0; // Inbound messages are typically successful

    return {
      deliveryRate: Number(deliveryRate.toFixed(2)),
      errorRate: Number(errorRate.toFixed(2)),
      incomingSuccessRate: Number(incomingSuccessRate.toFixed(2)),
      optOutCount: optOuts.length,
      totalSentToday: todayOutbound.length,
      totalReceivedToday: todayInbound.length,
      totalOutbound: outbound.length,
      totalInbound: inbound.length,
      totalDelivered: delivered.length,
      totalFailed: failed.length,
    };
  }, [messages]);

  const handleDateChange = () => {
    refresh();
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-pastel-pink/50 border border-pastel-pink/50 rounded-xl p-4">
          <p className="text-red-800">{error}</p>
          <Button variant="outline" size="sm" onClick={refresh} className="mt-2">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Twilio SMS Analytics</h1>
          <p className="text-gray-600 mt-1">Monitor your SMS messaging performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'chart' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('chart')}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Charts
          </Button>
          <Button
            variant={viewMode === 'table' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('table')}
          >
            <TableIcon className="h-4 w-4 mr-2" />
            Table
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Date Range Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-1 block">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                onBlur={handleDateChange}
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 mb-1 block">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                onBlur={handleDateChange}
              />
            </div>
            <div className="pt-6">
              <Button onClick={refresh} disabled={loading}>
                {loading ? 'Loading...' : 'Refresh'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-pastel-mint border border-pastel-mint/50 rounded-2xl p-5 shadow-sm">
          <CardHeader className="pb-2 p-0">
            <CardDescription className="text-sm text-gray-600">Delivery Rate</CardDescription>
            <CardTitle className="text-2xl text-gray-900">{stats.deliveryRate}%</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="text-xs text-gray-500">
              {stats.totalDelivered} / {stats.totalOutbound} delivered
            </div>
          </CardContent>
        </div>

        <div className="bg-pastel-pink border border-pastel-pink/50 rounded-2xl p-5 shadow-sm">
          <CardHeader className="pb-2 p-0">
            <CardDescription className="text-sm text-gray-600">Error Rate</CardDescription>
            <CardTitle className="text-2xl text-red-600">{stats.errorRate}%</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="text-xs text-gray-500">
              {stats.totalFailed} failed messages
            </div>
          </CardContent>
        </div>

        <div className="bg-pastel-yellow border border-pastel-yellow/50 rounded-2xl p-5 shadow-sm">
          <CardHeader className="pb-2 p-0">
            <CardDescription className="text-sm text-gray-600">Incoming Success</CardDescription>
            <CardTitle className="text-2xl text-gray-900">{stats.incomingSuccessRate}%</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="text-xs text-gray-500">
              {stats.totalInbound} received
            </div>
          </CardContent>
        </div>

        <div className="bg-pastel-purple border border-pastel-purple/50 rounded-2xl p-5 shadow-sm">
          <CardHeader className="pb-2 p-0">
            <CardDescription className="text-sm text-gray-600">Opt-Outs</CardDescription>
            <CardTitle className="text-2xl text-gray-900">{stats.optOutCount}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="text-xs text-gray-500">
              STOP requests
            </div>
          </CardContent>
        </div>

        <div className="bg-pastel-mint border border-pastel-mint/50 rounded-2xl p-5 shadow-sm">
          <CardHeader className="pb-2 p-0">
            <CardDescription className="text-sm text-gray-600">Sent Today</CardDescription>
            <CardTitle className="text-2xl text-gray-900">{stats.totalSentToday}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="text-xs text-gray-500">
              Outbound messages
            </div>
          </CardContent>
        </div>

        <div className="bg-pastel-yellow border border-pastel-yellow/50 rounded-2xl p-5 shadow-sm">
          <CardHeader className="pb-2 p-0">
            <CardDescription className="text-sm text-gray-600">Received Today</CardDescription>
            <CardTitle className="text-2xl text-gray-900">{stats.totalReceivedToday}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="text-xs text-gray-500">
              Inbound messages
            </div>
          </CardContent>
        </div>
      </div>

      {/* Charts or Table View */}
      {viewMode === 'chart' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Outbound Messages Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Outbound Messages Volume
              </CardTitle>
              <CardDescription>Messages sent over time</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : timeSeriesData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="outbound"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Outbound"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  No data available for the selected date range
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inbound Messages Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-green-600" />
                Inbound Messages Volume
              </CardTitle>
              <CardDescription>Messages received over time</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                </div>
              ) : timeSeriesData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeSeriesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="inbound"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Inbound"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  No data available for the selected date range
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Messages Table</CardTitle>
            <CardDescription>
              {messages.length} message{messages.length !== 1 ? 's' : ''} in selected range
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : messages.length > 0 ? (
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Direction</TableHead>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Body</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {messages.map((msg) => {
                      const msgDate = msg.date ? parseISO(msg.date) : null;
                      const formattedDate = msgDate && isValid(msgDate) 
                        ? format(msgDate, 'MMM dd, yyyy HH:mm')
                        : msg.date || '—';
                      
                      return (
                      <TableRow key={msg.sid}>
                        <TableCell className="whitespace-nowrap">
                          {formattedDate}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-3 py-1 rounded-xl text-xs font-medium ${
                              msg.direction === 'outbound'
                                ? 'bg-pastel-mint text-gray-800'
                                : 'bg-pastel-yellow text-gray-800'
                            }`}
                          >
                            {msg.direction}
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{msg.from}</TableCell>
                        <TableCell className="font-mono text-sm">{msg.to}</TableCell>
                        <TableCell>
                          <span
                            className={`px-3 py-1 rounded-xl text-xs font-medium ${
                              msg.status === 'delivered'
                                ? 'bg-pastel-mint text-gray-800'
                                : msg.status === 'failed' || msg.status === 'undelivered'
                                ? 'bg-pastel-pink text-gray-800'
                                : 'bg-pastel-yellow text-gray-800'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{msg.body || '—'}</TableCell>
                        <TableCell>
                          {msg.error_code ? (
                            <span className="text-red-600 text-xs">
                              {msg.error_code}: {msg.error_message || 'Error'}
                            </span>
                          ) : (
                            '—'
                          )}
                        </TableCell>
                      </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No messages found for the selected date range
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

