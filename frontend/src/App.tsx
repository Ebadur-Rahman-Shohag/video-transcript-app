import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppNav from "@/shared/components/layout/AppNav";
import HomePage from "@/features/transcripts/pages/HomePage";
import HistoryPage from "@/features/transcripts/pages/HistoryPage";
import JobDetailPage from "@/features/transcripts/pages/JobDetailPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <AppNav />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
