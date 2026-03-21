import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

interface WeeklyChartProps {
    data: { day: string; hours: number }[];
}

const WeeklyChart = ({ data }: WeeklyChartProps) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(246,247,251,0.05)" />
                <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'rgba(246,247,251,0.5)', fontSize: 12 }}
                />
                <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'rgba(246,247,251,0.5)', fontSize: 12 }}
                />
                <Tooltip
                    contentStyle={{
                        backgroundColor: '#243238',
                        border: '1px solid rgba(246,247,251,0.1)',
                        borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#F6F7FB' }}
                    itemStyle={{ color: '#F4B23A' }}
                />
                <Bar dataKey="hours" fill="#F4B23A" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default WeeklyChart;
