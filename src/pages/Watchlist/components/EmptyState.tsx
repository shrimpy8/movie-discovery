import { Link } from "react-router-dom";
import { MdBookmarkBorder } from "react-icons/md";
import { cn } from "@/utils/helper";
import { mainHeading, paragraph } from "@/styles";

const EmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4" data-testid="empty-watchlist">
      <MdBookmarkBorder className="text-8xl text-gray-600 mb-6" />

      <h2 className={cn(mainHeading, "mb-4")}>
        Your Watchlist is Empty
      </h2>

      <p className={cn(paragraph, "mb-8 max-w-md")}>
        Start building your personal collection by adding movies and TV shows you want to watch.
      </p>

      <div className="flex gap-4">
        <Link
          to="/movie"
          className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Browse Movies
        </Link>
        <Link
          to="/tv"
          className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Browse TV Shows
        </Link>
      </div>
    </div>
  );
};

export default EmptyState;
