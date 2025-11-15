interface Campaign {
  id: string;
  name: string;
  status: number;
}

interface CampaignSelectorProps {
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  onSelect: (campaign: Campaign) => void;
}

export function CampaignSelector({ campaigns, selectedCampaign, onSelect }: CampaignSelectorProps) {
  if (campaigns.length === 0) return null;

  return (
    <select
      value={selectedCampaign?.id || ''}
      onChange={(e) => {
        const campaign = campaigns.find(c => c.id === e.target.value);
        if (campaign) onSelect(campaign);
      }}
      className="px-4 py-2 border rounded-lg bg-white min-w-[300px] focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {campaigns.map(campaign => (
        <option key={campaign.id} value={campaign.id}>
          {campaign.name}
        </option>
      ))}
    </select>
  );
}

