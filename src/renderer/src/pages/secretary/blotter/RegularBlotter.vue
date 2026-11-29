<template>
    <div class="pt-8">
        <div class="breadcrumbs text-sm pb-8">
            <ul>
                <li style="font-family: satoshi;">
                    <a>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            class="h-4 w-4 stroke-current">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
                        </svg>
                        Home
                    </a>
                </li>
                <li style="font-family: satoshi;">
                    <a>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            class="h-4 w-4 stroke-current">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"></path>
                        </svg>
                        Residents
                    </a>
                </li>
                <li style="font-family: satoshi;">
                    <span class="inline-flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            class="h-4 w-4 stroke-current">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
                            </path>
                        </svg>
                        Blotter
                    </span>
                </li>
            </ul>
        </div>
        <div class="my-2 flex justify-between items-center">
            <button class="btn btn-accent btn-circle" @click="openBlotterModal"><svg
                    class="w-4 h-4 text-foreground dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
                    width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M5 12h14m-7 7V5" />
                </svg>
            </button>
     
        </div>
        <div class="overflow-y-auto max-h-[65vh] rounded-box border border-base-content/5 bg-base-100">
           </div>

        <RegularBlotterTable />
        <AddBlotter />
    </div>
</template>

<script setup>
import AddBlotter from './components/AddBlotter.vue'
import RegularBlotterTable from './components/RegularBlotterTable.vue';


function openBlotterModal() {
    const modal = document.getElementById('blotterModal')
    if (modal) modal.showModal()
}
</script>
