import { Link } from "react-router-dom";
import { ParkingCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-white dark:bg-slate-950 border-b border-border shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-primary rounded-lg p-2 group-hover:shadow-lg transition-shadow">
              <ParkingCircle className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">서울 주차장</h1>
              <p className="text-xs text-muted-foreground">Seoul Parking Info</p>
            </div>
          </Link>

        </div>
      </div>
    </header>
  );
}
