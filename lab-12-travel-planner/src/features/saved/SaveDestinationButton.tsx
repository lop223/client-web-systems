import { Bookmark } from "lucide-react";
import { Button } from "../../components";
import { useWishlistStore } from "./useWishlistStore";

interface SaveDestinationButtonProps {
  destinationId: string;
  variant?: "icon" | "button";
}

export function SaveDestinationButton({
  destinationId,
  variant = "icon",
}: SaveDestinationButtonProps) {
  const normalized = destinationId.toUpperCase();
  const isSaved = useWishlistStore((state) =>
    state.items.some((item) => item.destinationId === normalized),
  );
  const toggleSaved = useWishlistStore((state) => state.toggleSaved);

  const handleClick = () => {
    toggleSaved(normalized);
  };

  if (variant === "button") {
    return (
      <Button
        variant={isSaved ? "secondary" : "ghost"}
        onClick={handleClick}
        aria-pressed={isSaved}
        leftIcon={
          <Bookmark
            className={`h-4 w-4 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`}
          />
        }
      >
        {isSaved ? "У збережених" : "Зберегти"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isSaved}
      aria-label={isSaved ? "Видалити зі збережених" : "Додати до збережених"}
      title={isSaved ? "Видалити зі збережених" : "Додати до збережених"}
      className={`cursor-pointer rounded-lg p-2 transition-colors ${
        isSaved
          ? "bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-400"
          : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      }`}
    >
      <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
    </button>
  );
}
