import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePortal from "./pages/HomePortal";
import PublicAssetView from "./pages/PublicAssetView";
import PublicReportView from "./pages/PublicReportView";
import AdminAssets from "./pages/AdminAssets";
import AdminIssues from "./pages/AdminIssues";
import TechTasks from "./pages/TechTasks";

import { PublicLayout } from "./layouts/PublicLayout";
import { AdminLayout } from "./layouts/AdminLayout";
import { TechLayout } from "./layouts/TechLayout";

import { TECHNICIANS } from "./services/mockDb";

import "./App.css";

export default function App() {
  // Simulator state: current technician logged into the mobile portal
  const [currentTech, setCurrentTech] = useState(TECHNICIANS[0]);

  return (
    <BrowserRouter>
      <Routes>
        
        {/* Hub portal router */}
        <Route path="/" element={<HomePortal />} />

        {/* Public triage gateway */}
        <Route 
          path="/public/asset/:assetCode" 
          element={
            <PublicLayout>
              <PublicAssetView />
            </PublicLayout>
          } 
        />
        <Route 
          path="/public/report/:assetCode" 
          element={
            <PublicLayout>
              <PublicReportView />
            </PublicLayout>
          } 
        />

        {/* Administrative management zone */}
        <Route 
          path="/admin/assets" 
          element={
            <AdminLayout>
              <AdminAssets />
            </AdminLayout>
          } 
        />
        <Route 
          path="/admin/issues" 
          element={
            <AdminLayout>
              <AdminIssues />
            </AdminLayout>
          } 
        />

        {/* Technician workspace zone */}
        <Route 
          path="/technician/tasks" 
          element={
            <TechLayout 
              currentTech={currentTech} 
              onChangeTech={setCurrentTech} 
              technicians={TECHNICIANS}
            >
              <TechTasks currentTech={currentTech} />
            </TechLayout>
          } 
        />

      </Routes>
    </BrowserRouter>
  );
}
