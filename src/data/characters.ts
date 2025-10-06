import { useQuery } from '@tanstack/react-query';
import { Character } from '../types/characters';

interface CharactersResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

interface CharactersParams {
  name?: string;
  status?: string;
  refreshKey?: number;
}

export const useCharacters = ({
  name = '',
  status = '',
  refreshKey = 0,
}: CharactersParams = {}) => {
  return useQuery({
    queryKey: ['characters', name, status, refreshKey],
    queryFn: async (): Promise<CharactersResponse> => {
      const allCharacters: Character[] = [];
      let currentPage = 1;
      let totalPages = 1;
      let totalCount = 0;

      // TODO: this is inefficient, should use proper pagination but the API doesn't support page size
      while (currentPage <= totalPages) {
        const params = new URLSearchParams();
        params.append('page', currentPage.toString());

        if (name) {
          params.append('name', name);
        }

        if (status) {
          params.append('status', status);
        }

        const response = await fetch(
          `https://rickandmortyapi.com/api/character?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch characters');
        }

        const data: CharactersResponse = await response.json();

        // Set total info from first page
        if (currentPage === 1) {
          totalPages = data.info.pages;
          totalCount = data.info.count;
        }

        allCharacters.push(...data.results);
        currentPage++;
      }

      return {
        info: {
          count: totalCount,
          pages: totalPages,
          next: null,
          prev: null,
        },
        results: allCharacters,
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const useCharacter = (id: number) => {
  return useQuery({
    queryKey: ['character', id],
    queryFn: async (): Promise<Character> => {
      const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`);
      if (!response.ok) {
        throw new Error('Character not found');
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
};
