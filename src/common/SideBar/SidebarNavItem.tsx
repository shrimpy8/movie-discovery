import { NavLink } from "react-router-dom";
import { INavLink } from "@/types";
import { listItem, activeListItem } from "@/styles";
import { cn } from "@/utils/helper";
import WatchlistBadge from "../WatchlistBadge";

interface SidebarNavItemProps {
  link: INavLink;
  closeSideBar: () => void;
}

const SidebarNavItem = ({ link, closeSideBar }: SidebarNavItemProps) => {
  const isWatchlist = link.path === "/watchlist";

  return (
    <li>
      <NavLink
        to={link.path}
        className={({ isActive }) => {
          return cn(listItem, isActive && activeListItem);
        }}
        onClick={closeSideBar}
      >
        {<link.icon className="text-[18px]" />}
        <span>{link.title}</span>
        {isWatchlist && <WatchlistBadge />}
      </NavLink>
    </li>
  );
};

export default SidebarNavItem;
