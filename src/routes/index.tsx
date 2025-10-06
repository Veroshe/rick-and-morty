import { createFileRoute } from '@tanstack/react-router';
import { HomePage } from '../pages/Home.page';

export const Route = createFileRoute('/')({
  component: HomePage,
  validateSearch: (search: Record<string, unknown>) => {
    const result: {
      page?: number;
      name?: string;
      status?: string;
      pageSize?: string;
    } = {};

    if (search.page) {
      result.page = Number(search.page);
    }
    if (search.name) {
      result.name = search.name as string;
    }
    if (search.status) {
      result.status = search.status as string;
    }
    if (search.pageSize) {
      result.pageSize = search.pageSize as string;
    }

    return result;
  },
});
