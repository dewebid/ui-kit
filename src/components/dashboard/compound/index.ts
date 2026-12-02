import { DashboardRoot } from './dashboard'
import { DashboardSidebar } from './sidebar'
import { DashboardLayout } from './dashboard'
import { DashboardMain, DashboardSubNav, DashboardHeader, DashboardMainContent, DashboardMainFooter } from './main'
import { DashboardHead } from '../dashboard-head'
import { DashboardHeadInfo, DashboardHeadInfoItem } from '../dashboard-head-info'
import { FilterBar } from '../../ui/filter-bar'

export const Dashboard = Object.assign(DashboardRoot, {
  Layout: DashboardLayout,
  Header: DashboardHeader,
  Sidebar: DashboardSidebar,
  Main: DashboardMain,
  SubNav: DashboardSubNav,
  MainHeader: DashboardHead,
  MainHeaderInfo: DashboardHeadInfo,
  MainHeaderInfoItem: DashboardHeadInfoItem,
  MainContent: DashboardMainContent,
  MainFooter: DashboardMainFooter,
  FilterBar: FilterBar,
})


export * from './context'
export * from './dashboard'
export * from './sidebar'
export * from './main'
