import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface QueryStateOptions<T> {
  key: string;
  initialData?: T;
  staleTime?: number;
  cacheTime?: number;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

export function useQueryState<T>({
  key,
  initialData,
  staleTime = 1000 * 60 * 5, // 5 minutes
  cacheTime = 1000 * 60 * 30, // 30 minutes
  onSuccess,
  onError,
}: QueryStateOptions<T>) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery<T>({
    queryKey: [key],
    queryFn: async () => {
      try {
        const storedData = localStorage.getItem(key);
        return storedData ? JSON.parse(storedData) : initialData;
      } catch (err) {
        console.error(`Error loading state for ${key}:`, err);
        return initialData;
      }
    },
    initialData,
    staleTime,
    cacheTime,
    onSuccess,
    onError,
  });

  const { mutate: setState } = useMutation<T, Error, T>({
    mutationFn: async (newData: T) => {
      try {
        localStorage.setItem(key, JSON.stringify(newData));
        return newData;
      } catch (err) {
        throw new Error(`Error saving state for ${key}: ${err}`);
      }
    },
    onSuccess: (newData) => {
      queryClient.setQueryData([key], newData);
      onSuccess?.(newData);
    },
    onError: (err) => {
      console.error(`Error updating state for ${key}:`, err);
      onError?.(err);
    },
  });

  return {
    data,
    isLoading,
    error,
    setState,
  };
} 