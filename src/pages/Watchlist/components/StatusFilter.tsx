import { WatchStatus } from "@/types";

interface Props {
  selectedStatus: WatchStatus | 'all';
  onStatusChange: (status: WatchStatus | 'all') => void;
  statusCounts: {
    all: number;
    want_to_watch: number;
    watching: number;
    watched: number;
  };
}

const StatusFilter = ({ selectedStatus, onStatusChange, statusCounts }: Props) => {
  const filters: Array<{ value: WatchStatus | 'all'; label: string }> = [
    { value: 'all', label: 'All' },
    { value: 'want_to_watch', label: 'Want to Watch' },
    { value: 'watching', label: 'Watching' },
    { value: 'watched', label: 'Watched' },
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {filters.map((filter) => {
        const count = statusCounts[filter.value];
        const isSelected = selectedStatus === filter.value;

        return (
          <button
            key={filter.value}
            onClick={() => onStatusChange(filter.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              isSelected
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {filter.label}
            <span className="ml-2 text-xs opacity-75">({count})</span>
          </button>
        );
      })}
    </div>
  );
};

export default StatusFilter;
