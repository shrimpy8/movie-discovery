import { Link } from "react-router-dom";
import { MdClose } from "react-icons/md";
import { IWatchlistItem, WatchStatus } from "@/types";
import { useWatchlist } from "@/context/watchlistContext";
import Image from "@/common/Image";

interface Props {
  item: IWatchlistItem;
}

const WatchlistCard = ({ item }: Props) => {
  const { removeFromWatchlist, updateStatus, updateNotes } = useWatchlist();

  const title = item.original_title || item.name;
  const imageUrl = `https://image.tmdb.org/t/p/w500${item.poster_path}`;
  const detailUrl = `/${item.category}/${item.id}`;

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();

    if (window.confirm(`Remove "${title}" from watchlist?`)) {
      removeFromWatchlist(item.id);
    }
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateStatus(item.id, e.target.value as WatchStatus);
  };

  const handleNotesChange = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    updateNotes(item.id, e.target.value);
  };

  const getStatusColor = (status: WatchStatus): string => {
    const colors = {
      want_to_watch: 'bg-blue-600',
      watching: 'bg-yellow-600',
      watched: 'bg-green-600'
    };
    return colors[status];
  };

  return (
    <div className="group relative bg-gray-900 rounded-lg overflow-hidden hover:scale-105 transition-transform duration-200">
      {/* Link only wraps non-interactive content (image and info) */}
      <Link to={detailUrl} className="block">
        <div className="aspect-[2/3] relative">
          <Image
            src={imageUrl}
            alt={title || 'Movie poster'}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-3">
          <h3 className="font-semibold text-white truncate mb-1">
            {title}
          </h3>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="capitalize">{item.category}</span>
            {item.vote_average && (
              <>
                <span>•</span>
                <span>⭐ {item.vote_average.toFixed(1)}</span>
              </>
            )}
          </div>

          <div className="mt-2 text-xs text-gray-500">
            Added: {new Date(item.addedAt).toLocaleDateString()}
          </div>
        </div>
      </Link>

      {/* Remove button positioned absolutely outside Link */}
      <button
        onClick={handleRemove}
        className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
        aria-label="Remove from watchlist"
      >
        <MdClose className="text-xl" />
      </button>

      {/* Interactive elements outside Link */}
      <div className="px-3 pb-3">
        {/* Status Dropdown */}
        <div className="mt-3">
          <select
            value={item.status}
            onChange={handleStatusChange}
            className={`w-full text-xs font-medium text-white rounded px-2 py-1.5 cursor-pointer transition-colors ${getStatusColor(item.status)}`}
          >
            <option value="want_to_watch" className="bg-gray-800">
              Want to Watch
            </option>
            <option value="watching" className="bg-gray-800">
              Watching
            </option>
            <option value="watched" className="bg-gray-800">
              Watched
            </option>
          </select>
        </div>

        {/* Notes Field */}
        <div className="mt-3">
          <textarea
            defaultValue={item.notes}
            onBlur={handleNotesChange}
            placeholder="Add notes..."
            maxLength={500}
            rows={2}
            className="w-full text-xs bg-gray-800 text-gray-300 placeholder-gray-500 rounded px-2 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>
    </div>
  );
};

export default WatchlistCard;
