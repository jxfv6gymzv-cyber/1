import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Empty component
export function Empty() {
  return (
    <div className={cn("flex h-full items-center justify-center")} onClick={() => toast('Coming soon')}>
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          <i className="fa-solid fa-box-open text-gray-400 text-2xl"></i>
        </div>
        <p className="text-gray-500 dark:text-gray-400">暂无数据</p>
      </div>
    </div>
  );
}