import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface MetricsChartProps {
  data: any[];
  dataKey: string;
  dataKey2?: string;
  color: string;
  color2?: string;
  label: string;
  unit: string;
}

export function MetricsChart({ data, dataKey, dataKey2, color, color2, label, unit }: MetricsChartProps) {
  return (
    <div>
      <div className="mb-4">
        <p className="text-slate-500 text-sm">{label}</p>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="time" 
            tick={{ fontSize: 10, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            hide
          />
          <YAxis 
            tick={{ fontSize: 10, fill: '#64748b' }}
            tickLine={false}
            axisLine={false}
            width={35}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            formatter={(value: number, name: string) => {
              let labelName = name;
              // 网络图表
              if (name === 'networkIn') labelName = '下行';
              if (name === 'networkOut') labelName = '上行';
              // 磁盘图表
              if (name === 'diskRead') labelName = '读取';
              if (name === 'diskWrite') labelName = '写入';

              return [`${value.toFixed(2)} ${unit}`, labelName];
            }}
          />
          {dataKey2 && (
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              formatter={(value) => {
                // 网络图表
                if (value === 'networkIn') return '下行';
                if (value === 'networkOut') return '上行';
                // 磁盘图表
                if (value === 'diskRead') return '读取';
                if (value === 'diskWrite') return '写入';
                return value;
              }}
            />
          )}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2}
            dot={false}
            animationDuration={300}
          />
          {dataKey2 && (
            <Line
              type="monotone"
              dataKey={dataKey2}
              stroke={color2}
              strokeWidth={2}
              dot={false}
              animationDuration={300}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
