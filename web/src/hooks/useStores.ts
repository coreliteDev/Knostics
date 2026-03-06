import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as storesApi from '../api/stores';

export function useStores() {
  return useQuery({
    queryKey: ['stores'],
    queryFn: storesApi.listStores,
  });
}

export function useStore(id: number | undefined) {
  return useQuery({
    queryKey: ['stores', id],
    queryFn: () => storesApi.getStore(id!),
    enabled: id != null && id > 0,
  });
}

export function useCreateStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storesApi.createStore,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stores'] }),
  });
}

export function useUpdateStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { name: string; address?: string } }) =>
      storesApi.updateStore(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['stores'] });
      queryClient.invalidateQueries({ queryKey: ['stores', id] });
    },
  });
}

export function useDeleteStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storesApi.deleteStore,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stores'] }),
  });
}
