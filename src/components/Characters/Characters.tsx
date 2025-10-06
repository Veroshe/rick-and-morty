import { useCallback, useEffect, useState } from 'react';
import { IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  PaginationState,
  useReactTable,
} from '@tanstack/react-table';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useCharacters } from '../../data/characters';
import { Character } from '../../types/characters';

const columnHelper = createColumnHelper<Character>();

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'Alive', label: 'Alive' },
  { value: 'Dead', label: 'Dead' },
  { value: 'unknown', label: 'Unknown' },
];

const PAGE_SIZE_OPTIONS = [
  { value: '10', label: '10 per page' },
  { value: '20', label: '20 per page' },
  { value: '50', label: '50 per page' },
  { value: '100', label: '100 per page' },
];

export function Characters() {
  const search = useSearch({ from: '/' });
  const navigate = useNavigate({ from: '/' });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: (search.page || 1) - 1,
    pageSize: parseInt(search.pageSize || '20', 10),
  });
  const [nameFilter, setNameFilter] = useState(search.name || '');
  const [statusFilter, setStatusFilter] = useState(search.status || '');
  const [debouncedNameFilter] = useDebouncedValue(nameFilter, 500);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setPagination({
      pageIndex: (search.page || 1) - 1,
      pageSize: parseInt(search.pageSize || '20', 10),
    });
    setNameFilter(search.name || '');
    setStatusFilter(search.status || '');
  }, [search.page, search.name, search.status, search.pageSize]);

  const { data, isLoading, error, isError } = useCharacters({
    name: debouncedNameFilter,
    status: statusFilter,
    refreshKey,
  });

  const updateURL = useCallback(
    (updates: Record<string, string | number | null>) => {
      const newSearch = { ...search };

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '') {
          delete (newSearch as any)[key];
        } else {
          (newSearch as any)[key] = value.toString();
        }
      });

      navigate({ search: newSearch });
    },
    [search, navigate]
  );

  const handleNameFilterChange = (value: string) => {
    setNameFilter(value);
  };

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    updateURL({ name: debouncedNameFilter, page: 1 });
  }, [debouncedNameFilter]);

  const handleStatusFilterChange = (value: string | null) => {
    const newStatus = value === null ? '' : value;
    setStatusFilter(newStatus);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    updateURL({ status: newStatus, page: 1 });
  };

  const handlePageSizeChange = (value: string | null) => {
    const newPageSize = parseInt(value || '20', 10);
    setPagination((prev) => ({ ...prev, pageSize: newPageSize, pageIndex: 0 }));
    updateURL({ pageSize: newPageSize.toString(), page: 1 });
  };

  const handleClearFilters = () => {
    setNameFilter('');
    setStatusFilter('');
    setPagination((prev) => ({ ...prev, pageIndex: 0, pageSize: 20 }));
    navigate({ search: {} });
  };

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const columns = [
    columnHelper.accessor('image', {
      header: 'Avatar',
      cell: (info) => (
        <Avatar src={info.getValue()} alt={info.row.original.name} size="md" radius="md" />
      ),
      enableSorting: false,
    }),
    columnHelper.accessor('name', {
      header: 'Name',
      cell: (info) => (
        <Text fw={500} size="sm">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: (info) => {
        const status = info.getValue();
        const color = status === 'Alive' ? 'green' : status === 'Dead' ? 'red' : 'gray';
        return (
          <Badge color={color} variant="light">
            {status}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('species', {
      header: 'Species',
      cell: (info) => <Text size="sm">{info.getValue()}</Text>,
    }),
    columnHelper.accessor('gender', {
      header: 'Gender',
      cell: (info) => <Text size="sm">{info.getValue()}</Text>,
    }),
    columnHelper.accessor('origin.name', {
      header: 'Origin',
      cell: (info) => (
        <Text size="sm" c="dimmed">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('location.name', {
      header: 'Location',
      cell: (info) => (
        <Text size="sm" c="dimmed">
          {info.getValue()}
        </Text>
      ),
    }),
  ];

  const handlePaginationChange = (updater: any) => {
    const newPagination = typeof updater === 'function' ? updater(pagination) : updater;
    setPagination(newPagination);
    updateURL({ page: newPagination.pageIndex + 1 });
  };

  const handleCharacterClick = (characterId: number) => {
    navigate({
      to: '/characters/$characterId',
      params: { characterId: characterId.toString() },
    });
  };

  const table = useReactTable({
    data: data?.results || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      pagination,
    },
    onPaginationChange: handlePaginationChange,
    pageCount: Math.ceil((data?.results.length || 0) / pagination.pageSize),
    manualPagination: false, // Using client-side pagination
  });

  if (isLoading) {
    return (
      <Center h={400}>
        <Stack align="center">
          <Loader size="lg" />
          <Text>Loading characters...</Text>
        </Stack>
      </Center>
    );
  }

  if (isError) {
    return (
      <Alert icon={<IconAlertCircle size="1rem" />} title="Error" color="red" variant="light">
        {error?.message || 'Failed to load characters'}
      </Alert>
    );
  }

  return (
    <Container size="xl" py="md">
      <Stack gap="md">
        <Title order={2}>Rick & Morty Characters</Title>

        {/* Filter Controls */}
        <Paper withBorder p="md">
          <Group gap="md" align="end">
            <TextInput
              label="Filter by name"
              placeholder="Search characters..."
              value={nameFilter}
              onChange={(event) => handleNameFilterChange(event.currentTarget.value)}
              size="sm"
              style={{ flex: 1 }}
            />
            <Select
              label="Filter by status"
              data={STATUS_OPTIONS}
              value={statusFilter}
              onChange={handleStatusFilterChange}
              size="sm"
              w={150}
              clearable
            />
            <Select
              label="Page size"
              data={PAGE_SIZE_OPTIONS}
              value={pagination.pageSize.toString()}
              onChange={handlePageSizeChange}
              size="sm"
              w={140}
            />
            <Button
              variant="light"
              color="gray"
              onClick={handleClearFilters}
              size="sm"
              disabled={!nameFilter && !statusFilter && pagination.pageSize === 20}
            >
              Clear Filters
            </Button>
          </Group>
        </Paper>

        <Paper withBorder>
          <Table striped highlightOnHover>
            <Table.Thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <Table.Tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <Table.Th key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </Table.Th>
                  ))}
                </Table.Tr>
              ))}
            </Table.Thead>
            <Table.Tbody>
              {table.getRowModel().rows.map((row) => (
                <Table.Tr
                  key={row.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleCharacterClick(row.original.id)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--mantine-color-gray-0)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <Table.Td key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>

        {data && (
          <Group justify="space-between" align="center">
            <Text size="sm" c="dimmed">
              Showing {pagination.pageIndex * pagination.pageSize + 1} to{' '}
              {Math.min((pagination.pageIndex + 1) * pagination.pageSize, data.results.length)} of{' '}
              {data.results.length} characters
            </Text>

            <Group gap="md" align="center">
              <Button
                variant="light"
                color="blue"
                onClick={handleRefresh}
                size="sm"
                leftSection={<IconRefresh size={16} />}
                loading={isLoading}
              >
                Refresh
              </Button>
              <Pagination
                total={Math.ceil(data.results.length / pagination.pageSize)}
                value={pagination.pageIndex + 1}
                onChange={(page) => table.setPageIndex(page - 1)}
                size="sm"
              />
            </Group>
          </Group>
        )}
      </Stack>
    </Container>
  );
}
