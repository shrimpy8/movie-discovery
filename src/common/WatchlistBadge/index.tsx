import { useWatchlist } from "@/context/watchlistContext";

const WatchlistBadge = () => {
  const { getWatchlistCount } = useWatchlist();
  const count = getWatchlistCount();

  if (count === 0) {
    return null;
  }

  return (
    <span className="ml-auto bg-primary text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default WatchlistBadge;
