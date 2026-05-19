import { Heading, SimpleGrid, Stat, StatHelpText, StatLabel, StatNumber } from '@chakra-ui/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';

const demoSeries = [
  { name: 'Week 1', sends: 1200, opens: 340 },
  { name: 'Week 2', sends: 980, opens: 410 },
  { name: 'Week 3', sends: 1405, opens: 520 },
  { name: 'Week 4', sends: 1320, opens: 498 },
];

export function DashboardPage(): JSX.Element {
  return (
    <>
      <Heading size="lg" mb={8} color="white">
        Dashboard
      </Heading>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={10}>
        <Stat bg="gray.800" p={6} rounded="lg" borderWidth="1px" borderColor="gray.700">
          <StatLabel color="gray.400">Emails sent</StatLabel>
          <StatNumber color="white">12,482</StatNumber>
          <StatHelpText>This month (demo)</StatHelpText>
        </Stat>
        <Stat bg="gray.800" p={6} rounded="lg" borderWidth="1px" borderColor="gray.700">
          <StatLabel color="gray.400">Avg. open rate</StatLabel>
          <StatNumber color="white">36%</StatNumber>
          <StatHelpText>Across active campaigns</StatHelpText>
        </Stat>
        <Stat bg="gray.800" p={6} rounded="lg" borderWidth="1px" borderColor="gray.700">
          <StatLabel color="gray.400">Active contacts</StatLabel>
          <StatNumber color="white">8,204</StatNumber>
          <StatHelpText>Globally deduped</StatHelpText>
        </Stat>
      </SimpleGrid>

      <Heading size="md" mb={4} color="white">
        Trends
      </Heading>
      <SimpleGrid columns={{ base: 1, xl: 2 }} spacing={8}>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <AreaChart data={demoSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
              <Area type="monotone" dataKey="sends" stroke="#805AD5" fill="#805AD5" fillOpacity={0.15} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={demoSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ background: '#111827', borderColor: '#374151' }} />
              <Bar dataKey="opens" fill="#63B3ED" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SimpleGrid>
    </>
  );
}
