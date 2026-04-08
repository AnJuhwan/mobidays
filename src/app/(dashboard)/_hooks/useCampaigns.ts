import { useQuery } from "@tanstack/react-query";
import { fetchCampaigns } from "../_api/campaigns";
import { fetchDailyStats } from "../_api/dailyStats";
import { normalizeCampaign, normalizeDailyStat } from "@/entities/campaign";
import { useCampaignStore } from "../_store/campaignStore";

export function useCampaigns() {
  const { added, statusOverrides } = useCampaignStore();

  const query = useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const raw = await fetchCampaigns();
      return raw.map(normalizeCampaign);
    },
    staleTime: 0,
  });

  const data = query.data
    ? [
        ...added,
        ...query.data.map((c) =>
          statusOverrides[c.id] ? { ...c, status: statusOverrides[c.id] } : c
        ),
      ]
    : undefined;

  return { ...query, data };
}

export function useDailyStats() {
  return useQuery({
    queryKey: ["daily_stats"],
    queryFn: async () => {
      const raw = await fetchDailyStats();
      return raw.map(normalizeDailyStat);
    },
    staleTime: 0,
  });
}
