import React from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from '../pages/auth/LoginPage'
import { AdminLayout } from '../layouts/AdminLayout'
import { DashboardPage } from '../pages/dashboard/DashboardPage'
import { Rejection } from '../pages/operations/rejection/Rejection'
import { Transport } from '../pages/operations/transport/Transport'
import { MilkCollectionPage } from '../pages/operations/MilkCollectionPage'
import { MacineConnection } from '../pages/operations/macineconnection/MacineConnection'
import { ProcurementCollection } from '../pages/operations/procurementcollection/ProcurementCollection'
import { ManualCollection } from '../pages/operations/manualcollection/ManualCollection'
import { NonAnalyzed } from '../pages/master/nonanalyzed/NonAnalyzed'
// import { PortConnection } from '../pages/operations/portconnection/PortConnection'
import { Analyze } from '../pages/operations/analyze/Analyze'
import { Rootes } from '../pages/master/rootes/Rootes'
import { Vendors } from '../pages/master/vendors/Vendors'
import { Supervisors } from '../pages/master/supervisors/Supervisors'
import { Analyzed } from '../pages/master/analyzed/Analyzed'
import { Rejected } from '../pages/master/rejected/Rejected'
import { Users } from '../pages/master/users/Users'
import { DynamicRoutePage } from '../pages/common/DynamicRoutePage'
//reports
import { PeriodicReport } from '../pages/reports/periodic/PeriodicReport'
import { TruckReport } from '../pages/reports/truck/TruckReport'
import { RejectionReport } from '../pages/reports/rejection/RejectionReport'

export const AppRoutes: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        {/* Simple Login Page (zero validation, direct navigation) */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Admin Panel Layout & Operations */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="rejection-entry" element={<Rejection />} />
          <Route path="transport-entry" element={<Transport />} />
          <Route path="farmers" element={<DashboardPage />} />
          <Route path="collection" element={<MilkCollectionPage />} />
          <Route path="machine-connection" element={<MacineConnection />} />
          <Route path="procurement-collection" element={<ProcurementCollection />} />
          <Route path="manual-collection" element={<ManualCollection />} />
          <Route path="not-analyzed-data" element={<NonAnalyzed />} />
          
          
          <Route path="users" element={<Users />} />
          <Route path="analyze" element={<Analyze />} />
          <Route path="routes" element={<Rootes />} />
          <Route path="vendors" element={<Vendors />} />
          <Route path="supervisors" element={<Supervisors />} />

          <Route path="periodic-report" element={<PeriodicReport />} />
          <Route path="truck-sheet" element={<TruckReport />} />
          <Route path="rejection-report" element={<RejectionReport />} />

          <Route path="analyzed-sample" element={<Analyzed />} />
          <Route path="rejected-sample" element={<Rejected />} />
          <Route path="*" element={<DynamicRoutePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}

export default AppRoutes
