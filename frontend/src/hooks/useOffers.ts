// src/hooks/useOffers.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { offerService, OfferLetterData } from "@/services/offerService";

export function useOffers() {
  const queryClient = useQueryClient();

  const {
    data: offers = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["offers"],
    queryFn: () => offerService.getOffers(),
  });

  const createOfferMutation = useMutation({
    mutationFn: (offer: Omit<OfferLetterData, "id" | "created_at" | "updated_at">) =>
      offerService.createOffer(offer),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const signOfferMutation = useMutation({
    mutationFn: ({ id, signature }: { id: string; signature: string }) =>
      offerService.signOffer(id, signature),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  const rejectOfferMutation = useMutation({
    mutationFn: (id: string) => offerService.rejectOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["adminDashboardData"] });
    },
  });

  return {
    offers,
    isLoading,
    error,
    createOffer: createOfferMutation.mutateAsync,
    isCreating: createOfferMutation.isPending,
    signOffer: signOfferMutation.mutateAsync,
    isSigning: signOfferMutation.isPending,
    rejectOffer: rejectOfferMutation.mutateAsync,
    isRejecting: rejectOfferMutation.isPending,
  };
}

export function useOfferByApplication(applicationId?: string) {
  const {
    data: offer = null,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["offer", applicationId],
    queryFn: () =>
      applicationId ? offerService.getOfferByApplicationId(applicationId) : Promise.resolve(null),
    enabled: !!applicationId,
  });

  return {
    offer,
    isLoading,
    error,
  };
}
