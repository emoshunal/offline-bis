import { createRouter, createWebHashHistory } from 'vue-router'

import LoginView from '../pages/auth/LoginView.vue'
import HomeView from '../pages/secretary/HomeView.vue'
import LoginToken from '../pages/auth/LoginToken.vue'
import ResidentsView from '../pages/secretary/residents/ResidentsView.vue'
import HouseHoldsView from '../pages/secretary/residents/HouseholdsView.vue'
import BarangayClearance from '../pages/secretary/certificates/BarangayClearance.vue'
import GoodMoral from '../pages/secretary/certificates/GoodMoral.vue'
import Indigency from '../pages/secretary/certificates/Indigency.vue'
import JobSeeker from '../pages/secretary/certificates/JobSeeker.vue'
import LowIncome from '../pages/secretary/certificates/LowIncome.vue'
import Residency from '../pages/secretary/certificates/Residency.vue'
import IssuedDocuments from '../pages/secretary/certificates/IssuedDocuments.vue'
import RegularBlotter from '../pages/secretary/blotter/RegularBlotter.vue'
import Vawc from '../pages/secretary/blotter/Vawc.vue'
import BusinessPermit from '../pages/secretary/permit/BusinessPermit.vue'
import DisclosurePolicy from '../pages/secretary/policy/DisclosurePolicy.vue'
import TransactionHistory from '../pages/secretary/transaction/TransactionHistory.vue'
import NewResidentView from '../pages/secretary/residents/NewResidentView.vue'
// import NewResidentView from '../pages/secretary/residents/AddResidentView.vue'
import UserManagement from '../pages/superadmin/users/UserManagement.vue'
import ViewEachHousehold from '../pages/secretary/residents/components/ViewEachHousehold.vue'
import PetRegistration from '../pages/secretary/pet/RegisterPet.vue'
import RegisterAnimal from '../pages/secretary/pet/components/RegistrationAnimal.vue'
import Scanner from '../pages/secretary/pet/components/Scanner.vue'
import PetTagPrint from '../pages/secretary/pet/PetTagPrint.vue'

// Printing preview page
import BlotterPrint from '../print/BlotterPrint.vue'
import CertificatePrint from '../print/CertificatePrint.vue'
import BusinessPermitPrint from '../print/BusinessPermitPrint.vue'
import TreasurerHome from '../pages/treasurer/TreasurerHome.vue'
import CollectionIndex from '../pages/treasurer/collections/CollectionIndex.vue'
import ReceiptIndex from '../pages/treasurer/receipts/ReceiptIndex.vue'
import HouseholdContriIndex from '../pages/treasurer/household/HouseholdContriIndex.vue'
import PermitIndex from '../pages/treasurer/permits/PermitIndex.vue'
import DisbursementIndex from '../pages/treasurer/disbursement/DisbursementIndex.vue'
import ExpenseIndex from '../pages/treasurer/expense/ExpenseIndex.vue'
import AnnualBudgetIndex from '../pages/treasurer/budget/AnnualBudgetIndex.vue'
import AppropriationIndex from '../pages/treasurer/budget/AppropriationsIndex.vue'
import BudgetUtilizationIndex from '../pages/treasurer/budget/BudgetUtilizationIndex.vue'
import AssetsIndex from '../pages/treasurer/asset/AssetsIndex.vue'
import InventoryIndex from '../pages/treasurer/asset/InventoryIndex.vue'
import AssetAssignmentIndex from '../pages/treasurer/asset/AssetAssignmentIndex.vue'
import MaintenanceLogsIndex from '../pages/treasurer/asset/MaintenanceLogsIndex.vue'
import FinancialSummaryIndex from '../pages/treasurer/reports/FinancialSummaryIndex.vue'
import MonthlyReportIndex from '../pages/treasurer/reports/MonthlyReportIndex.vue'
import TemplateIndex from '../pages/treasurer/template/TemplateIndex.vue'
import ReportIndex from '../pages/treasurer/report/ReportIndex.vue'
import ReceiptPrint from '../pages/treasurer/receipts/ReceiptPrint.vue'
import UnitManagement from '../pages/superadmin/units/UnitManagement.vue'
import Summons_Print from '../print/SummonsPrint.vue'
import AgreementPrint from '../print/AgreementPrint.vue'
import OtherBlotterCertficate from '../print/OtherCertificateBlotter.vue'
import ArbitrationPrint from '../print/ArbitrationPrint.vue'
import ViewEachResident from '../pages/secretary/residents/components/ViewEachResident.vue'
import GenerateReport from '../pages/secretary/report/GenerateReport.vue'

const routes = [
  // Secretary Routes
  { path: '/', redirect: '/login' },
  { path: '/login', component: LoginView },
  { path: '/login-token', component: LoginToken },
  { path: '/home', component: HomeView },
  { path: '/residents', component: ResidentsView },
  { path: '/households', component: HouseHoldsView },
  { path: '/barangay-clearance', component: BarangayClearance },
  { path: '/good-moral', component: GoodMoral },
  { path: '/indigency', component: Indigency },
  { path: '/jobseeker', component: JobSeeker },
  { path: '/low-income', component: LowIncome },
  { path: '/residency', component: Residency },
  { path: '/issued-docs', component: IssuedDocuments },
  { path: '/regular-blotter', component: RegularBlotter },
  { path: '/vawc', component: Vawc },
  { path: '/business-permit', component: BusinessPermit },
  { path: '/disclosure-policy', component: DisclosurePolicy },
  { path: '/transactions', component: TransactionHistory },
  { path: '/report', component: GenerateReport },
  { path: '/newresident', component: NewResidentView },
  { path: '/view-each-household', component: ViewEachHousehold },
  {path: '/view-resident', component: ViewEachResident},
  { path: '/pet-registration', component: PetRegistration},
  {path: '/register-animal', component: RegisterAnimal},
  {path: '/scanner', component: Scanner},
  { path: '/pet-tag/:id', component: PetTagPrint },
  {path: '/generate-report', component: GenerateReport},

  // Superadmin Routes
  { path: '/superadmin', component: UserManagement },
  { path: '/superadmin/unit', component: UnitManagement },

  // Printing preview routes
  { path: '/certificate-preview-print', component: CertificatePrint },
  { path: '/other-blotter-ceritificate-print', component: OtherBlotterCertficate },
  { path: '/blotter-preview-print', component: BlotterPrint },
  { path: '/summons-preview-print', component: Summons_Print },
  { path: '/agreement-preview-print', component: AgreementPrint },
  { path: '/arbitration-preview-print', component: ArbitrationPrint },
  { path: '/permit-preview-print', component: BusinessPermitPrint },


  // Treasurer routes
  { path: '/treasurer', component: TreasurerHome },
  { path: '/treasurer/collections', component: CollectionIndex },
  { path: '/treasurer/receipts', component: ReceiptIndex },
  { path: '/treasurer/household-fees', component: HouseholdContriIndex },
  { path: '/treasurer/business-fees', component: PermitIndex },
  { path: '/treasurer/disbursements', component: DisbursementIndex },
  { path: '/treasurer/expenses', component: ExpenseIndex },
  { path: '/treasurer/annual-budget', component: AnnualBudgetIndex },
  { path: '/treasurer/appropriations', component: AppropriationIndex },
  { path: '/treasurer/utilization', component: BudgetUtilizationIndex },
  { path: '/treasurer/assets', component: AssetsIndex },
  { path: '/treasurer/inventory', component: InventoryIndex },
  { path: '/treasurer/assignment', component: AssetAssignmentIndex },
  { path: '/treasurer/maintenance', component: MaintenanceLogsIndex },
  { path: '/treasurer/financial-summary', component: FinancialSummaryIndex },
  { path: '/treasurer/monthly-report', component: MonthlyReportIndex },
  { path: '/treasurer/templates', component: TemplateIndex },
  { path: '/treasurer/report', component: ReportIndex },
  { path: '/treasurer/receipt/:id', component: ReceiptPrint }
]

const router = createRouter({
  history: createWebHashHistory(), // ✅ required for Electron
  routes
})

const HOME_BY_ROLE = { Admin: '/superadmin', Secretary: '/home', Treasurer: '/treasurer' }

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

router.beforeEach((to, from, next) => {
  const user = readUser()

  if (!user && to.path !== '/login') {
    next('/login')
  } else if (user && to.path === '/login') {
    next(HOME_BY_ROLE[user.user_role] || '/home')
  } else {
    next()
  }
})

export default router
