import React from 'react';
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

interface VelocityChartProps {
  data: Array<{
    date: string;
    events: number;
  }>;
}

export const VelocityChart: React.FC<VelocityChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
          stroke="#64748b"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#64748b"
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px',
            color: '#f1f5f9'
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="events"
          stroke="#3b82f6"
          strokeWidth={3}
          dot={{ fill: '#3b82f6', r: 4 }}
          activeDot={{ r: 6 }}
          name="Events per Day"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

interface MoodChartProps {
  data: Array<{
    date: string;
    score: number;
    label: string;
  }>;
}

export const MoodChart: React.FC<MoodChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
          stroke="#64748b"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#64748b"
          domain={[0, 10]}
          ticks={[0, 2, 4, 6, 8, 10]}
          style={{ fontSize: '12px' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px',
            color: '#f1f5f9'
          }}
          formatter={(value: any, name: string, props: any) => {
            return [`${value}/10 - ${props.payload.label}`, 'Mood Score'];
          }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="score"
          stroke="#10b981"
          strokeWidth={3}
          dot={{ fill: '#10b981', r: 4 }}
          activeDot={{ r: 6 }}
          name="Mood Score"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

interface PriceHistoryChartProps {
  data: Array<{
    date: string;
    price: number;
  }>;
}

export const PriceHistoryChart: React.FC<PriceHistoryChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
          stroke="#64748b"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#64748b"
          style={{ fontSize: '12px' }}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px',
            color: '#f1f5f9'
          }}
          formatter={(value: any) => [`$${value}`, 'Price']}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="price"
          stroke="#f59e0b"
          strokeWidth={3}
          dot={{ fill: '#f59e0b', r: 4 }}
          activeDot={{ r: 6 }}
          name="Price (USD)"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default VelocityChart;
