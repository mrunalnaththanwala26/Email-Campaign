import {
  Badge,
  Box,
  Button,
  Heading,
  Spinner,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  useToast,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';

type Campaign = {
  _id: string;
  title: string;
  status: string;
  steps: unknown[];
  contactIds: string[];
};

export function CampaignsPage(): JSX.Element {
  const toast = useToast();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['campaigns'],
    queryFn: async () => {
      const res = await api.get<{ data: Campaign[] }>('/campaigns');
      return res.data.data;
    },
  });

  const dispatch = async (id: string) => {
    try {
      await api.post(`/campaigns/${id}/dispatch`);
      toast({ title: 'Queued', description: 'Emails pushed to RabbitMQ', status: 'success' });
      await refetch();
    } catch {
      toast({ title: 'Dispatch failed', status: 'error' });
    }
  };

  return (
    <>
      <Heading size="lg" mb={6} color="white">
        Campaigns
      </Heading>
      <Box bg="gray.800" borderRadius="lg" borderWidth="1px" borderColor="gray.700" overflow="hidden">
        <TableContainer>
          <Table size="sm">
            <Thead bg="gray.900">
              <Tr>
                <Th color="gray.300">Title</Th>
                <Th color="gray.300">Status</Th>
                <Th color="gray.300">Contacts</Th>
                <Th color="gray.300">Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {isLoading && (
                <Tr>
                  <Td colSpan={4}>
                    <Spinner />
                  </Td>
                </Tr>
              )}
              {!isLoading &&
                data?.map((c) => (
                  <Tr key={c._id}>
                    <Td color="white">{c.title}</Td>
                    <Td>
                      <Badge colorScheme="purple">{c.status}</Badge>
                    </Td>
                    <Td color="gray.300">{c.contactIds?.length ?? 0}</Td>
                    <Td>
                      <Button size="sm" variant="outline" onClick={() => dispatch(c._id)}>
                        Dispatch
                      </Button>
                    </Td>
                  </Tr>
                ))}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}
