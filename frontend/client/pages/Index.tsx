import Header from "@/components/Header";
import ParkingList from "@/components/ParkingList";
import { Info } from "lucide-react";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Hero Section */}
        <div className="space-y-4 mb-12">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">
              서울 주차장 정보
            </h1>
            <p className="text-lg text-muted-foreground">
              서울시내 공영주차장, 구영주차장 정보를 한눈에 확인하세요
            </p>
          </div>

        </div>

        {/* Parking List */}
        <ParkingList />
      </main>

    </div>
  );
}
