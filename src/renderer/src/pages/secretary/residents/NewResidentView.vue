<!-- This layout is already working, I just need to redesign the form   -->

<template>
  <div class="flex min-h-[80vh] pt-8">
    <!-- Sidebar -->
    <aside
      class="w-72 border-r border-gray-200 bg-white hidden lg:flex flex-col sticky top-30 h-[80vh] rounded-2xl"
    >
      <div class="p-8">
        <div class="flex items-center gap-3 mb-8">
          <div
            class="h-8 w-8 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-blue-500/20"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="3"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </div>
          <span class="text-sm font-black uppercase tracking-widest text-gray-900">Registry</span>
        </div>

        <nav class="space-y-1">
          <button
            v-for="(item, index) in navItems"
            :key="index"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group"
            :class="
              index === 0
                ? 'bg-blue-50 text-primary'
                : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
            "
          >
            <div
              class="h-6 w-6 rounded-lg border-2 flex items-center justify-center text-[10px] font-black"
              :class="
                index === 0
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-200 group-hover:border-gray-300'
              "
            >
              {{ index + 1 }}
            </div>
            <span class="text-[11px] font-black uppercase tracking-wider">{{ item }}</span>
          </button>
        </nav>
      </div>

      <div class="mt-auto p-8 border-t border-gray-100">
        <div class="p-4 bg-gray-50 rounded-2xl border border-gray-100">
          <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
            Current Session
          </p>
          <p class="text-[11px] font-bold text-gray-700 uppercase">Admin: Rabon_Registrar</p>
        </div>
      </div>
    </aside>

    <!-- Main form -->
    <main class="flex-1 p-12 max-w-6xl mx-auto w-full">
      <header class="mb-12 flex items-end justify-between">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span
              class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest"
              >Form 201-A</span
            >
            <span class="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400"
              >New Entry</span
            >
          </div>
          <h1 class="text-4xl font-black text-gray-900 uppercase tracking-tight">
            Add Resident Record
          </h1>
          <p class="text-sm font-bold text-gray-400 mt-2 uppercase tracking-wide">
            Official registration for the
            <span class="text-primary">Barangay Information System</span>.
          </p>
        </div>
        <!-- <button
          @click="seed"
          class="h-11 px-6 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary transition-all shadow-xl shadow-gray-200"
        >
          Auto-Seed Data
        </button> -->
      </header>
      <div class="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div class="p-8 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
          <div>
            <h2 class="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">
              01. Identity Information
            </h2>
            <p class="text-[10px] font-bold text-gray-400 uppercase mt-1">
              Legal name and biological demographics
            </p>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5 text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>

        <div class="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          <div v-for="field in personalFields" :key="field.label" class="flex flex-col gap-2 group">
            <label class="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">{{
              field.label
            }}</label>
            <div class="relative">
              <input
                :type="field.type"
                v-model="form[field.model]"
                :placeholder="field.placeholder"
                class="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none"
              />
              <p class="text-[9px] font-bold text-gray-300 uppercase mt-2 ml-1 tracking-wider">
                {{ field.hint }}
              </p>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary transition-colors"
            >
              Place of Birth
            </label>
            <div class="relative">
              <input
                type="text"
                v-model="form.pob"
                placeholder="City / Municipality"
                class="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none capitalize placeholder:text-gray-300"
              />
            </div>
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider">
              Official city/town of birth
            </label>
          </div>

          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
            >
              Citizenship
            </label>
            <div class="relative">
              <input
                type="text"
                v-model="form.citizenship"
                placeholder="Filipino"
                class="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none placeholder:text-gray-400"
              />
            </div>
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider">
              Leave blank if Filipino citizen
            </label>
          </div>

          <div class="flex flex-col gap-2">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
            >
              Marital Status
            </label>
            <div class="relative">
              <select
                v-model="form.marital_status"
                class="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none cursor-pointer"
              >
                <option disabled selected value="">Select status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Widowed">Widowed</option>
                <option value="Separated">Separated</option>
              </select>
            </div>
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider">
              Current civil status
            </label>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1"
              >Registered Voter</label
            >
            <div class="flex p-1 bg-gray-50 rounded-2xl h-[52px]">
              <button
                @click="form.voter = 1"
                type="button"
                :class="form.voter === 1 ? 'bg-white text-primary shadow-sm' : 'text-gray-400'"
                class="flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Yes
              </button>
              <button
                @click="form.voter = 0"
                type="button"
                :class="form.voter === 0 ? 'bg-white text-primary shadow-sm' : 'text-gray-400'"
                class="flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                No
              </button>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1"
              >Person With Disability</label
            >
            <div class="flex p-1 bg-gray-50 rounded-2xl h-[52px]">
              <button
                @click="form.pwd = 1"
                type="button"
                :class="form.pwd === 1 ? 'bg-white text-primary shadow-sm' : 'text-gray-400'"
                class="flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                Yes
              </button>
              <button
                @click="form.pwd = 0"
                type="button"
                :class="form.pwd === 0 ? 'bg-white text-primary shadow-sm' : 'text-gray-400'"
                class="flex-1 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
              >
                No
              </button>
            </div>
          </div>
          <div class="lg:col-span-3 flex flex-col gap-3 group mt-2">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary transition-colors"
            >
              Vaccination Status
            </label>

            <div class="flex p-1.5 bg-gray-50 rounded-[2rem] w-full h-[64px] items-center">
              <button
                type="button"
                @click="form.vaccination_status = 'Fully Vaccinated'"
                :class="
                  form.vaccination_status === 'Fully Vaccinated'
                    ? 'bg-white text-primary shadow-md shadow-blue-500/5 ring-1 ring-black/5'
                    : 'text-gray-400 hover:text-gray-600'
                "
                class="flex-1 h-full rounded-[1.5rem] flex items-center justify-center gap-3 transition-all duration-200"
              >
                <div
                  :class="
                    form.vaccination_status === 'Fully Vaccinated' ? 'bg-primary' : 'bg-gray-300'
                  "
                  class="h-1.5 w-1.5 rounded-full"
                ></div>
                <span class="text-[11px] font-black uppercase tracking-widest"
                  >Fully Vaccinated</span
                >
              </button>

              <button
                type="button"
                @click="form.vaccination_status = 'Partially Vaccinated'"
                :class="
                  form.vaccination_status === 'Partially Vaccinated'
                    ? 'bg-white text-primary shadow-md shadow-blue-500/5 ring-1 ring-black/5'
                    : 'text-gray-400 hover:text-gray-600'
                "
                class="flex-1 h-full rounded-[1.5rem] flex items-center justify-center gap-3 transition-all duration-200"
              >
                <div
                  :class="
                    form.vaccination_status === 'Partially Vaccinated'
                      ? 'bg-amber-400'
                      : 'bg-gray-300'
                  "
                  class="h-1.5 w-1.5 rounded-full"
                ></div>
                <span class="text-[11px] font-black uppercase tracking-widest"
                  >Partially Vaccinated</span
                >
              </button>

              <button
                type="button"
                @click="form.vaccination_status = 'Unvaccinated'"
                :class="
                  form.vaccination_status === 'Unvaccinated'
                    ? 'bg-white text-primary shadow-md shadow-blue-500/5 ring-1 ring-black/5'
                    : 'text-gray-400 hover:text-gray-600'
                "
                class="flex-1 h-full rounded-[1.5rem] flex items-center justify-center gap-3 transition-all duration-200"
              >
                <div
                  :class="
                    form.vaccination_status === 'Unvaccinated' ? 'bg-rose-400' : 'bg-gray-300'
                  "
                  class="h-1.5 w-1.5 rounded-full"
                ></div>
                <span class="text-[11px] font-black uppercase tracking-widest">Unvaccinated</span>
              </button>
            </div>

            <p class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-2 tracking-[0.1em]">
              Select one status to update resident health record
            </p>
          </div>
        </div>
      </div>
      <div class="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div class="p-8 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
          <div>
            <h2 class="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">
              01. Contact & Address Details
            </h2>
            <p class="text-[10px] font-bold text-gray-400 uppercase mt-1">
              Provide the complete residential location
            </p>
          </div>
        </div>
        <div
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 font-satoshi lg:col-span-3 p-10"
        >
          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary transition-colors"
            >
              Residency Status
            </label>
            <div class="relative">
              <select
                v-model="form.residency_status"
                class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="Permanent">Permanent Resident</option>
                <option value="Temporary">Temporary Resident</option>
                <option value="Boarder">Boarder / Lodger</option>
                <option value="Tenant">Tenant</option>
                <option value="Informal Settler">Informal Settler</option>
                <option value="Deceased">Deceased</option>
                <option value="Moved Out">Moved Out</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider"
              >Current status of residency</label
            >
          </div>

          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
            >
              Resident Since
            </label>
            <input
              type="date"
              v-model="form.resident_since"
              class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none"
            />
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider"
              >Start date of residency</label
            >
          </div>

          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
            >
              Phone Number
            </label>
            <input
              type="text"
              v-model="form.phone"
              placeholder="09XX XXX XXXX"
              class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none placeholder:text-gray-300"
            />
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider"
              >Active contact number</label
            >
          </div>

          <div
            v-if="form.residency_status === 'Other'"
            class="lg:col-span-3 flex flex-col gap-2 group animate-in fade-in slide-in-from-top-2 duration-300"
          >
            <label class="text-[10px] font-black uppercase text-primary tracking-[0.2em] ml-1">
              Specify Residency Detail
            </label>
            <input
              type="text"
              v-model="otherResidency"
              placeholder="Please specify residency type..."
              class="w-full px-5 py-3.5 bg-blue-50/50 border border-blue-100/50 rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none placeholder:text-blue-200"
            />
          </div>

          <div class="flex flex-col gap-2 group lg:col-span-2">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
            >
              House No. / Street
            </label>
            <input
              type="text"
              v-model="form.house_no_st"
              placeholder="e.g. 123 Mabini St."
              class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none placeholder:text-gray-300"
            />
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider"
              >Street address or house number</label
            >
          </div>

          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
            >
              {{ bUnit }}
            </label>
            <div class="relative">
              <select
                v-model="sitioName"
                class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none cursor-pointer capitalize"
              >
                <option value="" disabled selected>Select {{ bUnit }}</option>
                <option
                  v-for="item in unit"
                  :key="item.barangay_unit_id"
                  :value="item.unit_name"
                  class="capitalize"
                >
                  {{ item.unit_name }}
                </option>
              </select>
            </div>
            <label class="text-[9px] font-bold text-gray-300 uppercase mt-1 ml-1 tracking-wider"
              >Local administrative unit</label
            >
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div class="p-8 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
          <div>
            <h2 class="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">
              03. Household Information
            </h2>
            <p class="text-[10px] font-bold text-gray-400 uppercase mt-1">
              Provide household information
            </p>
          </div>
        </div>
        <div
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 font-satoshi lg:col-span-3 p-8"
        >
          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
              >Household Role</label
            >
            <div class="relative">
              <select
                v-model="form.household_type"
                class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="" disabled selected>Select type</option>
                <option value="Head">Head</option>
                <option value="Member">Member</option>
              </select>
            </div>
          </div>

          <div
            v-if="form.household_type === 'Member'"
            class="lg:col-span-2 flex flex-col gap-2 group relative"
          >
            <label class="text-[10px] font-black uppercase text-primary tracking-[0.2em] ml-1"
              >Household Head Name</label
            >
            <div class="relative">
              <input
                type="text"
                v-model="search_name_query"
                @input="onSearch"
                @focus="onFocusInput"
                :readonly="inputLocked"
                class="w-full px-5 py-3.5 bg-blue-50/50 border border-blue-100/30 rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none capitalize"
                placeholder="Enter the household head"
              />
              <ul
                v-if="showResults && searchResults.length"
                class="absolute w-full bg-white border border-gray-100 rounded-2xl mt-2 shadow-xl z-50 max-h-48 overflow-y-auto p-2"
              >
                <li
                  v-for="resident in searchResults"
                  :key="resident.resident_id"
                  @click="selectResident(resident)"
                  class="p-3 hover:bg-gray-50 rounded-xl cursor-pointer text-[12px] font-bold text-gray-700 capitalize"
                >
                  {{ resident.household_head_name }}
                </li>
              </ul>
            </div>
          </div>

          <template v-if="form.household_type === 'Head'">
            <div class="flex flex-col gap-2 group">
              <label
                class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
                >Ownership Status</label
              >
              <select
                v-model="form.ownership_status"
                class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none"
              >
                <option value="Owned">Owned</option>
                <option value="Renting">Renting</option>
                <option value="Caretaker">Caretaker</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div class="flex flex-col gap-2 group">
              <label
                class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
                >Housing type</label
              >
              <select
                v-model="form.housing_type"
                class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none"
              >
                <option value="Concrete">Concrete</option>
                <option value="Wood">Wood</option>
                <option value="Mix">Mix</option>
              </select>
            </div>

            <div class="flex flex-col gap-2 group">
              <label
                class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
                >Water source</label
              >
              <select
                v-model="form.water_system_status"
                class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none"
              >
                <option value="Level I">Level I</option>
                <option value="Level II">Level II</option>
                <option value="Level III">Level III</option>
              </select>
            </div>
          </template>

          <div v-if="form.household_type === 'Member'" class="flex flex-col gap-2 group">
            <label class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1"
              >Relationship (HH)</label
            >
            <select
              v-model="form.relationship_to_household_head"
              class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none"
            >
              <option value="Child">Child</option>
              <option value="Spouse">Spouse</option>
              <option value="Relative">Relative</option>
            </select>
          </div>

          <div class="flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
              >Family Role</label
            >
            <select
              v-model="form.family_type"
              class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none"
            >
              <option value="Head">Head</option>
              <option value="Member">Member</option>
            </select>
          </div>

          <div v-if="form.family_type === 'Head'" class="lg:col-span-2 flex flex-col gap-2 group">
            <label
              class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1 group-focus-within:text-primary"
              >Assistance Programs</label
            >
            <input
              type="text"
              v-model="form.benefits"
              placeholder="e.g: 4Ps, AICS"
              class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 outline-none"
            />
          </div>

          <div
            v-if="form.family_type === 'Member'"
            class="lg:col-span-2 flex flex-col gap-2 group relative"
          >
            <label class="text-[10px] font-black uppercase text-primary tracking-[0.2em] ml-1"
              >Family Head Name</label
            >
            <input
              type="text"
              v-model="search_name_query_f"
              @input="onSearch_f"
              @focus="onFocusInput_f"
              :readonly="inputLocked_f"
              class="w-full px-5 py-3.5 bg-blue-50/50 border border-blue-100/30 rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 outline-none capitalize"
              placeholder="Enter the family head"
            />
            <ul
              v-if="showResults_f && searchResults_f.length"
              class="absolute w-full bg-white border border-gray-100 rounded-2xl mt-2 shadow-xl z-50 max-h-48 overflow-y-auto p-2 top-full"
            >
              <li
                v-for="resident in searchResults_f"
                :key="resident.resident_id"
                @click="selectResident_f(resident)"
                class="p-3 hover:bg-gray-50 rounded-xl cursor-pointer text-[12px] font-bold text-gray-700 capitalize"
              >
                {{ resident.family_head_name }}
              </li>
            </ul>
          </div>

          <template v-if="form.family_type === 'Head'">
            <div class="lg:col-span-3 border-t border-gray-100 mt-6 pt-10">
              <h3 class="text-[10px] font-black text-gray-900 uppercase tracking-[0.2em] mb-8">
                Social Economic Data
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="flex flex-col gap-2 group">
                  <label
                    class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1"
                    >Source of Income</label
                  >
                  <select
                    v-model="form.soi"
                    class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 transition-all outline-none appearance-none cursor-pointer"
                  >
                    <option value="Employment">Employment</option>
                    <option value="Business">Business</option>
                    <option value="Unemployed">Unemployed</option>
                  </select>
                </div>
                <div class="flex flex-col gap-2 group">
                  <label
                    class="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] ml-1"
                    >Monthly Income (₱)</label
                  >
                  <input
                    type="text"
                    v-model="form.income"
                    placeholder="Enter amount"
                    class="w-full px-5 py-3.5 bg-gray-50 border-none rounded-2xl text-[13px] font-bold text-gray-800 focus:ring-4 focus:ring-primary/5 outline-none"
                  />
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>

      <div class="sticky bottom-8 mt-12">
        <div
          class="p-6 bg-white/80 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-2xl flex items-center justify-between"
        >
          <div class="flex items-center gap-4">
            <div class="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2.5"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Record Status
              </p>
              <p class="text-xs font-black text-gray-900 uppercase">Ready for validation</p>
            </div>
          </div>
          <button
            @click="submitForm"
            class="px-10 py-4 bg-primary text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-blue-500/30"
          >
            Save Resident Record
          </button>
        </div>
      </div>


      <Snackbar ref="snackbar" />
    </main>
  </div>
</template>

<script setup>
import { computed, ref, toRaw, reactive, watch, onMounted } from 'vue'
import Snackbar from '../../../components/Snackbar.vue'
import { useResidents } from '../../../composables/useResidents'
import { useUsers } from '../../../composables/useUsers'
import { useUnit } from '../../../composables/useUnit'

// Dummy data generation
import { generateDummyResidents } from '../../../seeder/AddResident'
async function seed() {
  await generateDummyResidents()
  alert('Dummy residents seeded successfully')
}
//  end of dummy data generation
const { addResident, searchFamilydHead, searchHouseholdHead } = useResidents()
const { fetchUnit, unit } = useUnit()
const { currentUser } = useUsers()
const snackbar = ref(null)

const residencyStatus = ref('')
const otherResidency = ref('')
const bUnit = window.env.barangayUnit
const sitioName = ref('')
const searchResults = ref([])
const showResults = ref(false)
const selectedResident = ref(null)
const search_name_query = ref('')
const searchResults_f = ref([])
const showResults_f = ref(false)
const selectedResident_f = ref(null)
const search_name_query_f = ref('')
const inputLocked = ref(false)
const inputLocked_f = ref(false)
let searchTimeout = null

const navItems = [
  'Basic Information',
  'Contact and Address',
  'Household Data',
  'Socio-Economic',
  'ID Details'
]
const personalFields = [
  {
    label: 'First Name',
    model: 'first_name',
    type: 'text',
    placeholder: 'e.g. Juan',
    required: true,
    hint: 'Legal first name'
  },
  {
    label: 'Middle Name',
    model: 'middle_name',
    type: 'text',
    placeholder: 'e.g. Santos',
    required: false,
    hint: 'Leave blank if none'
  },
  {
    label: 'Last Name',
    model: 'last_name',
    type: 'text',
    placeholder: 'e.g. Dela Cruz',
    required: true,
    hint: 'Family surname'
  },
  {
    label: 'Date of Birth',
    model: 'dob',
    type: 'date',
    placeholder: '',
    required: true,
    hint: 'Used for age'
  }
]

onMounted(async () => {
  await fetchUnit()
})
const isInvalid = computed(() => {
  return search_name_query.value.trim() !== '' && !selectedResident.value
})

const isInvalid_f = computed(() => {
  return search_name_query_f.value.trim() !== '' && !selectedResident_f.value
})

const isFormInvalid = computed(() => {
  return isInvalid.value || isInvalid_f.value
})

const onSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    if (search_name_query.value.trim() === '') {
      searchResults.value = []
      return
    }

    const res = await searchHouseholdHead(search_name_query.value)
    if (res && res.success) {
      searchResults.value = res.residents
      showResults.value = true
    } else {
      searchResults.value = []
    }
  }, 300)
  console.log(searchResults.value)
}
const selectResident = (resident) => {
  search_name_query.value = `${resident.household_head_name}`
  form.household_id = resident.household_id
  selectedResident.value = resident
  inputLocked.value = true
  showResults.value = false
}
const onFocusInput = () => {
  if (inputLocked.value) {
    inputLocked.value = false
    selectedResident.value = null
  }

  showResults.value = true
}

const onFocusInput_f = () => {
  if (inputLocked_f.value) {
    inputLocked_f.value = false
    selectedResident_f.value = null
  }

  showResults_f.value = true
}
const onSearch_f = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    if (search_name_query_f.value.trim() === '') {
      searchResults_f.value = []
      return
    }

    const res = await searchFamilydHead(search_name_query_f.value)
    if (res && res.success) {
      searchResults_f.value = res.residents
      showResults_f.value = true // ✅ show dropdown when there are results
    } else {
      searchResults_f.value = []
    }
  }, 300)
}

const selectResident_f = (resident) => {
  search_name_query_f.value = `${resident.family_head_name}`
  form.family_id = resident.family_id
  selectedResident_f.value = resident
  inputLocked_f.value = true
  showResults_f.value = false
}
const form = reactive({
  first_name: '',
  last_name: '',
  middle_name: '',
  suffix: '',
  age: null,
  dob: '',
  gender: '',
  pob: '',
  citizenship: 'Filipino',
  marital_status: 'Single',
  pwd: 0,
  voter: 0,
  residency_status: 'Permanent',
  residency_status_other: null,
  resident_since: '',
  house_no_st: '',
  sitio: '',
  phone: '',
  soi: '',
  income: '',
  relationship_to_household_head: '',
  relationship_to_family_head: '',
  household_id: null,
  household_type: '',
  family_type: '',
  family_id: null,
  housing_type: '',
  ownership_status: '',
  vaccination_status: '',
  water_system_status: '',
  benefits: '',
  added_by_user_id: currentUser.value?.user_id
})
const submitForm = async () => {
  const missing = []
  if (!String(form.first_name || '').trim()) missing.push('first name')
  if (!String(form.last_name || '').trim()) missing.push('last name')
  if (!form.gender) missing.push('sex')
  if (!form.dob) missing.push('date of birth')
  if (!String(sitioName.value || '').trim()) missing.push(bUnit || 'sitio')
  if (missing.length) {
    snackbar.value.showSnackbar(`Please fill in: ${missing.join(', ')}.`, 'error')
    return
  }
  form.sitio = `${bUnit} ${sitioName.value}`
  const res = await addResident(JSON.parse(JSON.stringify(toRaw(form))))
  if (res.success) {
    resetForm()
    snackbar.value.showSnackbar(
      `Resident ${form.first_name} ${form.last_name} added successfully!`,
      'success'
    )
  } else {
    snackbar.value.showSnackbar(`Failed to add resident. Please try again.`, 'error')
  }
}

function resetForm() {
  form.first_name = ''
  form.last_name = ''
  form.middle_name = ''
  form.suffix = ''
  form.age = null
  form.dob = ''
  form.gender = ''
  form.pob = ''
  form.citizenship = 'Filipino'
  form.marital_status = 'Single'
  form.pwd = 0
  form.voter = 0
  form.residency_status = 'Permanent'
  form.residency_status_other = null
  form.resident_since = ''
  form.house_no_st = ''
  form.sitio = ''
  form.phone = ''
  form.soi = ''
  form.income = ''
  form.relationship_to_household_head = ''
  form.relationship_to_family_head = ''
  form.household_id = null
  form.household_type = ''
  form.family_type = ''
  form.family_id = null
  form.housing_type = ''
  form.ownership_status = ''
  form.vaccination_status = ''
  form.water_system_status = ''
  form.benefits = ''
  search_name_query.value = ''
  search_name_query_f.value = ''
}

watch(
  () => form.household_type,
  (newVal) => {
    if (newVal === 'Head') {
      form.family_type = 'Head'
    }
  }
)
const finalResidency = computed(() => {
  return residencyStatus.value === 'Other' ? otherResidency.value : residencyStatus.value
})
</script>
<style scoped>
select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af' stroke-width='3'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5' /%3E%3C/svg%3E");
  background-position: right 1.25rem center;
  background-repeat: no-repeat;
  background-size: 1rem;
}

input[type='date']::-webkit-calendar-picker-indicator {
  cursor: pointer;
  filter: opacity(0.5);
}
</style>
