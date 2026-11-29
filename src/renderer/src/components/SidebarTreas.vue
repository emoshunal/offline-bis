<template>
  <div class="flex h-screen">
    <aside class="bg-base-100 border-r border-base-300 p-4 flex flex-col overflow-y-auto print:hidden">
      <div class="flag-stripe -mx-4 -mt-4 mb-4"></div>
      <div class="flex items-center gap-3 px-2 pb-4 mb-2 border-b border-base-300">
        <img src="../assets/lgu-logo.svg" alt="Barangay Logo" class="w-12 h-12" />
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-secondary">Treasury</p>
          <p class="text-sm font-black text-primary leading-tight">Brgy. {{ barangayName }}</p>
        </div>
      </div>

      <ul class="menu flex-1 gap-2">
        <!-- Dashboard -->
        <li>
          <RouterLink to="/treasurer" active-class="bg-primary text-primary-content rounded-lg">
            <svg
              class="w-6 h-6 text-gray-800 dark:text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M3 12l2-2m0 0l7-7 7 7M13 5v6h6"
              />
            </svg>
            Dashboard
          </RouterLink>
        </li>

        <!-- Collections & Income -->
        <li>
          <details>
            <summary class="flex items-center gap-2">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 8c-2.21 0-4 1.79-4 4m8 0c0-2.21-1.79-4-4-4m-6 4h.01M18 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Collections & Income
            </summary>
            <ul>
              <li><RouterLink to="/treasurer/collections" active-class="bg-primary text-primary-content rounded-lg">Collection Records</RouterLink></li>
              <li><RouterLink to="/treasurer/receipts" active-class="bg-primary text-primary-content rounded-lg">Issued Receipts</RouterLink></li>
              <li><RouterLink to="/treasurer/household-fees" active-class="bg-primary text-primary-content rounded-lg">Household Contributions</RouterLink></li>
              <li><RouterLink to="/treasurer/business-fees" active-class="bg-primary text-primary-content rounded-lg">Business Permit Fees</RouterLink></li>
              <!-- <li><RouterLink to="/treasurer/misc-income" active-class="bg-primary text-primary-content rounded-lg">Miscellaneous Income</RouterLink></li> -->
            </ul>
          </details>
        </li>

        <!-- Disbursements / Expenses -->
        <li>
          <details>
            <summary class="flex items-center gap-2">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 8v8m4-4H8m9-7a9 9 0 110 18 9 9 0 010-18z"
                />
              </svg>
              Disbursements
            </summary>
            <ul>
              <li><RouterLink to="/treasurer/disbursements" active-class="bg-primary text-primary-content rounded-lg">Disbursement Records</RouterLink></li>
              <!-- <li><RouterLink to="/treasurer/petty-cash" active-class="bg-primary text-primary-content rounded-lg">Petty Cash</RouterLink></li> -->
              <li><RouterLink to="/treasurer/expenses" active-class="bg-primary text-primary-content rounded-lg">Expense Categories</RouterLink></li>
            </ul>
          </details>
        </li>

        <!-- Budget Management -->
        <li>
          <details>
            <summary class="flex items-center gap-2">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 8c-3.866 0-7 2.686-7 6s3.134 6 7 6 7-2.686 7-6-3.134-6-7-6zm0-4v4"
                />
              </svg>
              Budget Management
            </summary>
            <ul>
              <li><RouterLink to="/treasurer/annual-budget" active-class="bg-primary text-primary-content rounded-lg">Annual Budget</RouterLink></li>
              <li><RouterLink to="/treasurer/appropriations" active-class="bg-primary text-primary-content rounded-lg">Appropriations</RouterLink></li>
              <li><RouterLink to="/treasurer/utilization" active-class="bg-primary text-primary-content rounded-lg">Budget Utilization</RouterLink></li>
            </ul>
          </details>
        </li>

        <!-- Asset & Inventory Tracking -->
        <li>
          <details>
            <summary class="flex items-center gap-2">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M4 4h16v16H4zM4 9h16"
                />
              </svg>
              Asset Tracking
            </summary>
            <ul>
              <li><RouterLink to="/treasurer/assets" active-class="bg-primary text-primary-content rounded-lg">Barangay Assets</RouterLink></li>
              <li><RouterLink to="/treasurer/inventory" active-class="bg-primary text-primary-content rounded-lg">Inventory List</RouterLink></li>
              <!-- <li><RouterLink to="/treasurer/assignment" active-class="bg-primary text-primary-content rounded-lg">Asset Assignment</RouterLink></li> -->
              <li><RouterLink to="/treasurer/maintenance" active-class="bg-primary text-primary-content rounded-lg">Maintenance Logs</RouterLink></li>
            </ul>
          </details>
        </li>

        <!-- Reports -->
        <!-- <li>
          <details>
            <summary class="flex items-center gap-2">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 17v-6h13v6M9 17H6v4h15v-4H9zM6 11V9a2 2 0 012-2h9"
                />
              </svg>
              Reports & Summary
            </summary>
            <ul>
              <li><RouterLink to="/treasurer/financial-summary" active-class="bg-primary text-primary-content rounded-lg">Financial Summary</RouterLink></li>
              <li><RouterLink to="/treasurer/monthly-report" active-class="bg-primary text-primary-content rounded-lg">Monthly Reports</RouterLink></li>
              <li><RouterLink to="/treasurer/audit-trail" active-class="bg-primary text-primary-content rounded-lg">Audit Trail</RouterLink></li>
            </ul>
          </details>
        </li> -->

        <!-- Backup & Settings -->
        <li>
          <details>
            <summary class="flex items-center gap-2">
              <svg
                class="w-6 h-6 text-gray-800 dark:text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="2"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M12 6v6l4 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Settings & Backup
            </summary>
            <ul>
              <li><RouterLink to="/treasurer/templates" active-class="bg-primary text-primary-content rounded-lg">Receipt Templates</RouterLink></li>
              <li><a @click="backup" active-class="text-gray-800 rounded-lg">Backup & Restore</a></li>
            </ul>
          </details>
        </li>

           <li>
        <RouterLink active-class="bg-primary text-primary-content rounded-lg" 
        to="/treasurer/report"
        >
          <svg
            class="w-6 h-6 text-gray-800 dark:text-white"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 17v-5h1.5a1.5 1.5 0 1 1 0 3H5m12 2v-5h2m-2 3h2M5 10V7.914a1 1 0 0 1 .293-.707l3.914-3.914A1 1 0 0 1 9.914 3H18a1 1 0 0 1 1 1v6M5 19v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1M10 3v4a1 1 0 0 1-1 1H5m6 4v5h1.375A1.627 1.627 0 0 0 14 15.375v-1.75A1.627 1.627 0 0 0 12.375 12H11Z"
            />
          </svg>

          Generate Report
        </RouterLink>
      </li>
      </ul>

      <!-- Footer -->
      <div class="mt-auto mx-auto">
        <img src="../assets/barangay-logo.png" alt="Barangay Logo" class="w-40 h-auto py-2" />
        <button class="btn btn-sm btn-error w-full" @click="logout">Logout</button>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { useUsers } from '../composables/useUsers'
const { logout } = useUsers()
const barangayName = window.env?.barangayName || ''

function backup(){
  alert("Need to attach NAS - Network Attached Storage to backup and send to cloud storage");
}

</script>

<style scoped>
@media print {
  aside {
    display: none !important;
  }
}
</style>
