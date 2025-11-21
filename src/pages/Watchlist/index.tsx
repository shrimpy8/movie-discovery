import { useState, useMemo } from "react";
import { useWatchlist } from "@/context/watchlistContext";
import { Loader } from "@/common";
import { maxWidth, mainHeading } from "@/styles";
import { cn } from "@/utils/helper";
import { WatchStatus } from "@/types";
import WatchlistCard from "./components/WatchlistCard";
import EmptyState from "./components/EmptyState";
import StatusFilter from "./components/StatusFilter";
import ExportImport from "./components/ExportImport";

const Watchlist = () => {
  const { watchlist, getWatchlistCount } = useWatchlist();
  const [selectedStatus, setSelectedStatus] = useState<WatchStatus | 'all'>('all');
  const count = getWatchlistCount();

  // Filter items based on selected status
  const filteredItems = useMemo(() => {
    if (!watchlist) return [];
    if (selectedStatus === 'all') return watchlist;
    return watchlist.filter(item => item.status === selectedStatus);
  }, [watchlist, selectedStatus]);

  // Calculate counts for each status
  const statusCounts = useMemo(() => {
    if (!watchlist) {
      return {
        all: 0,
        want_to_watch: 0,
        watching: 0,
        watched: 0
      };
    }

    return {
      all: watchlist.length,
      want_to_watch: watchlist.filter(item => item.status === 'want_to_watch').length,
      watching: watchlist.filter(item => item.status === 'watching').length,
      watched: watchlist.filter(item => item.status === 'watched').length
    };
  }, [watchlist]);

  if (!watchlist) {
    return <Loader />;
  }

  if (count === 0) {
    return <EmptyState />;
  }

  return (
    <div className={cn(maxWidth, "py-8")}>
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className={cn(mainHeading, "mb-2")}>
              My Watchlist
            </h1>
            <p className="text-gray-400" data-testid="watchlist-count">
              {count} {count === 1 ? 'item' : 'items'} saved
            </p>
          </div>
          <ExportImport />
        </div>

        <StatusFilter
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          statusCounts={statusCounts}
        />
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">
            No items with status "{selectedStatus.replace('_', ' ')}"
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredItems.map((item) => (
            <WatchlistCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
