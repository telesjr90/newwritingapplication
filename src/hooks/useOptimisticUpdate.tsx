import { useCallback, useRef } from 'react';
import { useQueryClient, useMutation, UseMutationOptions } from '@tanstack/react-query';

interface OptimisticUpdateOptions<TData, TVariables> {
  queryKey: string | readonly unknown[];
  mutationFn: (variables: TVariables) => Promise<TData>;
  updateFn: (oldData: TData | undefined, variables: TVariables) => TData;
  rollbackFn?: (oldData: TData | undefined, error: Error) => void;
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables, context: { previousData: TData | undefined }) => void;
  onSettled?: (data: TData | null, error: Error | null, variables: TVariables) => void;
}

export function useOptimisticUpdate<TData, TVariables>({
  queryKey,
  mutationFn,
  updateFn,
  rollbackFn,
  onSuccess,
  onError,
  onSettled,
}: OptimisticUpdateOptions<TData, TVariables>) {
  const queryClient = useQueryClient();
  const previousDataRef = useRef<TData>();

  const mutation = useMutation<TData, Error, TVariables>({
    mutationFn,
    onMutate: async (variables) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey });

      // Snapshot the previous value
      previousDataRef.current = queryClient.getQueryData<TData>(queryKey);

      // Optimistically update to the new value
      queryClient.setQueryData<TData>(queryKey, (old) => updateFn(old, variables));

      return { previousData: previousDataRef.current };
    },
    onError: (error, variables, context) => {
      // Rollback to the previous value if available
      if (context?.previousData !== undefined) {
        if (rollbackFn) {
          rollbackFn(context.previousData, error);
        } else {
          queryClient.setQueryData(queryKey, context.previousData);
        }
      }

      onError?.(error, variables, { previousData: context?.previousData });
    },
    onSuccess: (data, variables) => {
      // Update with the actual server data
      queryClient.setQueryData(queryKey, data);
      onSuccess?.(data, variables);
    },
    onSettled: (data, error, variables) => {
      // Refetch after error or success to ensure cache consistency
      queryClient.invalidateQueries({ queryKey });
      onSettled?.(data, error, variables);
    },
  });

  const optimisticUpdate = useCallback(
    (variables: TVariables) => {
      return mutation.mutate(variables);
    },
    [mutation]
  );

  const optimisticUpdateAsync = useCallback(
    (variables: TVariables) => {
      return mutation.mutateAsync(variables);
    },
    [mutation]
  );

  return {
    optimisticUpdate,
    optimisticUpdateAsync,
    isLoading: mutation.isLoading,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
}

// Helper HOC for components that need optimistic updates
export function withOptimisticUpdate<P extends object, TData, TVariables>(
  WrappedComponent: React.ComponentType<P>,
  options: Omit<OptimisticUpdateOptions<TData, TVariables>, 'mutationFn'> & {
    getMutationFn: (props: P) => (variables: TVariables) => Promise<TData>;
  }
) {
  return function WithOptimisticUpdateWrapper(props: P) {
    const mutationFn = options.getMutationFn(props);
    const optimisticUpdate = useOptimisticUpdate({
      ...options,
      mutationFn,
    });

    return <WrappedComponent {...props} optimisticUpdate={optimisticUpdate} />;
  };
} 