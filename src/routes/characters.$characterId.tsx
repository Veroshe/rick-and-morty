import { createFileRoute } from '@tanstack/react-router';
import { CharacterDetailsPage } from '../pages/CharacterDetails.page';

export const Route = createFileRoute('/characters/$characterId')({
  component: CharacterDetailsPage,
  validateSearch: (search: Record<string, unknown>) => {
    const result: {
      page?: number;
      name?: string;
      status?: string;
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

    return result;
  },
});
