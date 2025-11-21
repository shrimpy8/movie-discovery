import { MdBookmark, MdBookmarkBorder } from "react-icons/md";
import { useWatchlist } from "@/context/watchlistContext";
import { IMovie } from "@/types";
import { cn } from "@/utils/helper";

interface Props {
  item: IMovie;
  category: 'movie' | 'tv';
  className?: string;
  showLabel?: boolean;
}

const BookmarkButton = ({ item, category, className, showLabel = false }: Props) => {
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const inWatchlist = isInWatchlist(item.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (inWatchlist) {
      // Confirm before removing
      if (window.confirm('Remove from watchlist?')) {
        removeFromWatchlist(item.id);
      }
    } else {
      addToWatchlist(item, category);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200",
        inWatchlist
          ? "bg-primary text-white hover:bg-primary/90"
          : "bg-gray-800/80 text-gray-300 hover:bg-gray-700",
        className
      )}
      aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
      title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
    >
      {inWatchlist ? (
        <MdBookmark className="text-xl" />
      ) : (
        <MdBookmarkBorder className="text-xl" />
      )}
      {showLabel && (
        <span className="text-sm font-medium">
          {inWatchlist ? "Saved" : "Save"}
        </span>
      )}
    </button>
  );
};

export default BookmarkButton;
