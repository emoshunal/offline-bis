<template>
  <div class="flex justify-center sm:flex-row items-start mx-auto mb-8 gap-6 p-6">
    <div class="w-1/3 flex flex-col gap-6">
      <div class="card card-border bg-base-100 shadow-sm">
        <div class="card-body">
          <div class="flex justify-between">
            <div>
              <h2 class="card-title text-xl line-2 capitalize font-bold">
                {{ resident.resident_name }}
              </h2>
              <p
                :class="
                  ({
                    'badge badge-accent badge-outline badge-sm text-center':
                      resident.residency_status === 'Permanent'
                  },
                  {
                    'badge badge-info badge-outline badge-sm':
                      resident.residency_status === 'Temporary'
                  },
                  {
                    'badge badge-warning badge-outline badge-sm':
                      resident.residency_status === 'Boarder'
                  },
                  {
                    'badge badge-primary badge-outline badge-sm':
                      resident.residency_status === 'Tenant'
                  },
                  {
                    'badge badge-ghost badge-sm':
                      resident.residency_status === 'Deceased' ||
                      resident.residency_status === 'Moved Out'
                  },
                  {
                    'badge badge-accent badge-outline badge-sm':
                      resident.residency_status_other !== null ||
                      (resident.residency_status_other !== undefined &&
                        resident.residency_status !== '')
                  })
                "
              >
                {{
                  resident.residency_status
                    ? resident.residency_status
                    : resident.residency_status_other
                }}
                {{
                  resident.residency_status === 'Permanent' ||
                  resident.residency_status === 'Temporary'
                    ? 'Resident'
                    : ''
                }}
              </p>
            </div>
            <div>
              <button class="btn btn-circle btn-ghost">
                <svg
                  class="w-6 h-6 text-muted-foreground dark:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    stroke-linecap="square"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M7 19H5a1 1 0 0 1-1-1v-1a3 3 0 0 1 3-3h1m4-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm7.441 1.559a1.907 1.907 0 0 1 0 2.698l-6.069 6.069L10 19l.674-3.372 6.07-6.07a1.907 1.907 0 0 1 2.697 0Z"
                  />
                </svg>
              </button>
            </div>
          </div>
          <hr class="my-2 text-gray-200" />
          <div class="rounded-2xl bg-base-200 p-4 flex justify-between gap-4">
            <div>
              <p class="text-xs text-muted-foreground">Gender</p>
              <p class="font-medium text-foreground flex items-center">{{ resident.gender }}</p>
            </div>
          </div>
          <div class="rounded-2xl bg-base-200 p-4">
            <p class="text-xs text-muted-foreground">Birthdate</p>
            <p class="font-medium text-foreground flex items-center">
              {{ formatDate(resident.dob) }}
            </p>
          </div>
          <div class="rounded-2xl bg-base-200 p-4">
            <p class="text-xs text-muted-foreground">Place of Birth</p>
            <p class="font-medium text-foreground flex items-center capitalize">
              {{ resident.pob }}
            </p>
          </div>
          <div class="rounded-2xl bg-base-200 p-4">
            <p class="text-xs text-muted-foreground">Civil Status</p>
            <p class="font-medium text-foreground flex items-center">
              {{ resident.marital_status }}
            </p>
          </div>
          <!-- <div class="rounded-2xl bg-base-200 p-4">
            <p class="text-xs text-muted-foreground">Citizenship</p>
            <p class="font-medium text-foreground flex items-center capitalize">
              {{ resident.citizenship }}
            </p>
          </div> -->
        </div>
      </div>

      <div class="card bg-base-100 shadow-sm">
        <div class="card-body">
          <p class="font-bold text-muted-foreground flex items-center gap-2">
            <svg
              class="w-6 h-6 text-blue-400 dark:text-white"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                fill-rule="evenodd"
                d="M17 10v1.126c.367.095.714.24 1.032.428l.796-.797 1.415 1.415-.797.796c.188.318.333.665.428 1.032H21v2h-1.126c-.095.367-.24.714-.428 1.032l.797.796-1.415 1.415-.796-.797a3.979 3.979 0 0 1-1.032.428V20h-2v-1.126a3.977 3.977 0 0 1-1.032-.428l-.796.797-1.415-1.415.797-.796A3.975 3.975 0 0 1 12.126 16H11v-2h1.126c.095-.367.24-.714.428-1.032l-.797-.796 1.415-1.415.796.797A3.977 3.977 0 0 1 15 11.126V10h2Zm.406 3.578.016.016c.354.358.574.85.578 1.392v.028a2 2 0 0 1-3.409 1.406l-.01-.012a2 2 0 0 1 2.826-2.83ZM5 8a4 4 0 1 1 7.938.703 7.029 7.029 0 0 0-3.235 3.235A4 4 0 0 1 5 8Zm4.29 5H7a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h6.101A6.979 6.979 0 0 1 9 15c0-.695.101-1.366.29-2Z"
                clip-rule="evenodd"
              />
            </svg>
            Actions
          </p>
          <hr class="my-2 text-gray-200" />
          <div class="flex flex-col gap-2">
            <div
              class="w-full rounded-lg text-left hover:bg-gray-200 p-2 flex items-center gap-2 cursor-pointer"
              @click="moreDialog(resident)"
            >
              <svg
                class="w-5 h-5 text-blue-400 dark:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  fill-rule="evenodd"
                  d="M9 2.221V7H4.221a2 2 0 0 1 .365-.5L8.5 2.586A2 2 0 0 1 9 2.22ZM11 2v5a2 2 0 0 1-2 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2 2 2 0 0 0 2 2h12a2 2 0 0 0 2-2 2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2V4a2 2 0 0 0-2-2h-7Zm-6 9a1 1 0 0 0-1 1v5a1 1 0 1 0 2 0v-1h.5a2.5 2.5 0 0 0 0-5H5Zm1.5 3H6v-1h.5a.5.5 0 0 1 0 1Zm4.5-3a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1.376A2.626 2.626 0 0 0 15 15.375v-1.75A2.626 2.626 0 0 0 12.375 11H11Zm1 5v-3h.375a.626.626 0 0 1 .625.626v1.748a.625.625 0 0 1-.626.626H12Zm5-5a1 1 0 0 0-1 1v5a1 1 0 1 0 2 0v-1h1a1 1 0 1 0 0-2h-1v-1h1a1 1 0 1 0 0-2h-2Z"
                  clip-rule="evenodd"
                />
              </svg>
              Generate Certificate
            </div>
            <div
              class="w-full rounded-lg text-left hover:bg-gray-200 p-2 flex items-center gap-2 cursor-pointer"
              @click="setRemarks(resident)"
            >
              <svg
                class="w-5 h-5 text-blue-400 dark:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M7.833 2c-.507 0-.98.216-1.318.576A1.92 1.92 0 0 0 6 3.89V21a1 1 0 0 0 1.625.78L12 18.28l4.375 3.5A1 1 0 0 0 18 21V3.889c0-.481-.178-.954-.515-1.313A1.808 1.808 0 0 0 16.167 2H7.833Z"
                />
              </svg>

              Set Remarks
            </div>
            <div
              class="w-full rounded-lg text-red-500 text-left hover:bg-red-100 p-2 flex items-center gap-2 cursor-pointer"
              @click="deleteModal"
            >
              <svg
                class="w-5 h-5 text-red-500 dark:text-white"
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
                  d="M7.757 12h8.486M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>

              Delete Resident
            </div>
            <ConfirmDelete
              ref="confirmModal"
              title="Delete Resident"
               :message="getDeleteMessage(resident)"
              confirmText="Yes, Delete!"
                @confirm="(done) => deleteResident(resident.resident_id, done)"
              />
          </div>
        </div>
      </div>
    </div>
    <div class="w-2/3">
      <div class="flex flex-col items- gap-6">
        <div class="flex gap-6">
          <div class="card bg-base-100 flex-grow shadow-sm">
            <div class="card-body p-6">
              <div class="flex items-center justify-between h-full">
                <!-- Left: Text -->
                <div class="flex flex-col justify-center">
                  <h2 class="text-3xl text-purple-400 font-semibold">8</h2>
                  <p class="text-sm text-muted-foreground">Requested Certificates</p>
                </div>

                <!-- Right: Icon -->
                <div class="flex items-center justify-center">
                  <svg
                    class="w-12 h-12 text-purple-500"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M13.1602 21C13.1602 21.5523 13.6079 22 14.1602 22H15.1602C15.7124 22 16.1602 21.5523 16.1602 21L16.1602 3C16.1602 2.44772 15.7124 2 15.1602 2H14.1602C13.6079 2 13.1602 2.44772 13.1602 3L13.1602 21Z"
                      fill="#ECD7F7"
                    />
                    <path
                      d="M2.5 21C2.5 21.5523 2.94772 22 3.5 22H4.5C5.05228 22 5.5 21.5523 5.5 21V11C5.5 10.4477 5.05228 10 4.5 10H3.5C2.94772 10 2.5 10.4477 2.5 11V21Z"
                      fill="#ECD7F7"
                    />
                    <path
                      d="M8.83008 22C8.27779 22 7.83008 21.5523 7.83008 21L7.83008 13C7.83008 12.4477 8.27779 12 8.83008 12H9.83008C10.3824 12 10.8301 12.4477 10.8301 13V21C10.8301 21.5523 10.3824 22 9.83008 22H8.83008Z"
                      fill="#ECD7F7"
                    />
                    <path
                      d="M18.4902 21C18.4902 21.5523 18.938 22 19.4902 22H20.4902C21.0425 22 21.4902 21.5523 21.4902 21V7C21.4902 6.44772 21.0425 6 20.4902 6H19.4902C18.938 6 18.4902 6.44772 18.4902 7V21Z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <div class="card bg-base-100 flex-grow shadow-sm">
            <div class="card-body p-6">
              <div class="flex items-center justify-between h-full">
                <!-- Left: Text -->
                <div class="flex flex-col justify-center">
                  <h2 class="text-3xl text-blue-500 font-semibold">{{ numberOfFamilyMembers }}</h2>
                  <p class="text-sm text-muted-foreground">Family Members</p>
                </div>

                <!-- Right: Icon -->
                <div class="flex items-center justify-center">
                  <svg
                    class="w-12 h-12 text-blue-500"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M13.1602 21C13.1602 21.5523 13.6079 22 14.1602 22H15.1602C15.7124 22 16.1602 21.5523 16.1602 21L16.1602 3C16.1602 2.44772 15.7124 2 15.1602 2H14.1602C13.6079 2 13.1602 2.44772 13.1602 3L13.1602 21Z"
                      fill="#B8E5FC"
                    />
                    <path
                      d="M2.5 21C2.5 21.5523 2.94772 22 3.5 22H4.5C5.05228 22 5.5 21.5523 5.5 21V11C5.5 10.4477 5.05228 10 4.5 10H3.5C2.94772 10 2.5 10.4477 2.5 11V21Z"
                      fill="#B8E5FC"
                    />
                    <path
                      d="M8.83008 22C8.27779 22 7.83008 21.5523 7.83008 21L7.83008 13C7.83008 12.4477 8.27779 12 8.83008 12H9.83008C10.3824 12 10.8301 12.4477 10.8301 13V21C10.8301 21.5523 10.3824 22 9.83008 22H8.83008Z"
                      fill="#B8E5FC"
                    />
                    <path
                      d="M18.4902 21C18.4902 21.5523 18.938 22 19.4902 22H20.4902C21.0425 22 21.4902 21.5523 21.4902 21V7C21.4902 6.44772 21.0425 6 20.4902 6H19.4902C18.938 6 18.4902 6.44772 18.4902 7V21Z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div class="card bg-base-100 flex-grow shadow-sm">
            <div class="card-body p-6">
              <div class="flex items-center justify-between h-full">
                <!-- Left: Text -->
                <div class="flex flex-col justify-center">
                  <h2 class="text-3xl text-orange-500 font-semibold">{{ numberOfVotersInFamily }}</h2>
                  <p class="text-sm text-muted-foreground">Voters in the Family</p>
                </div>

                <!-- Right: Icon -->
                <div class="flex items-center justify-center">
                  <svg
                    class="w-12 h-12 text-orange-500"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M13.1602 21C13.1602 21.5523 13.6079 22 14.1602 22H15.1602C15.7124 22 16.1602 21.5523 16.1602 21L16.1602 3C16.1602 2.44772 15.7124 2 15.1602 2H14.1602C13.6079 2 13.1602 2.44772 13.1602 3L13.1602 21Z"
                      fill="#F5DBC6"
                    />
                    <path
                      d="M2.5 21C2.5 21.5523 2.94772 22 3.5 22H4.5C5.05228 22 5.5 21.5523 5.5 21V11C5.5 10.4477 5.05228 10 4.5 10H3.5C2.94772 10 2.5 10.4477 2.5 11V21Z"
                      fill="#F5DBC6"
                    />
                    <path
                      d="M8.83008 22C8.27779 22 7.83008 21.5523 7.83008 21L7.83008 13C7.83008 12.4477 8.27779 12 8.83008 12H9.83008C10.3824 12 10.8301 12.4477 10.8301 13V21C10.8301 21.5523 10.3824 22 9.83008 22H8.83008Z"
                      fill="#F5DBC6"
                    />
                    <path
                      d="M18.4902 21C18.4902 21.5523 18.938 22 19.4902 22H20.4902C21.0425 22 21.4902 21.5523 21.4902 21V7C21.4902 6.44772 21.0425 6 20.4902 6H19.4902C18.938 6 18.4902 6.44772 18.4902 7V21Z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div></div>
      </div>
      <div class="flex flex-col gap-6">
        <div class="flex items-start justify-center gap-6">
          <div class="card bg-base-100 shadow-sm w-1/2">
            <div class="card-body">
              <p class="flex text-muted-foreground font-bold items-center gap-2">
                <svg
                  class="w-6 h-6 text-blue-400 dark:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M7.978 4a2.553 2.553 0 0 0-1.926.877C4.233 6.7 3.699 8.751 4.153 10.814c.44 1.995 1.778 3.893 3.456 5.572 1.68 1.679 3.577 3.018 5.57 3.459 2.062.456 4.115-.073 5.94-1.885a2.556 2.556 0 0 0 .001-3.861l-1.21-1.21a2.689 2.689 0 0 0-3.802 0l-.617.618a.806.806 0 0 1-1.14 0l-1.854-1.855a.807.807 0 0 1 0-1.14l.618-.62a2.692 2.692 0 0 0 0-3.803l-1.21-1.211A2.555 2.555 0 0 0 7.978 4Z"
                  />
                </svg>
                Contact and Address Information
              </p>
              <hr class="my-2 text-gray-200" />
              <div class="space-y-4">
                <div>
                  <p class="text-sm text-muted-foreground text-xs">Phone Number</p>
                  <p class="font-medium text-foreground">{{ resident.phone || 'N/A' }}</p>
                </div>
                <div>
                  <p class="text-sm text-muted-foreground text-xs">Home Location</p>
                  <p class="font-medium text-foreground">
                    #{{ resident.house_no_st }} {{ resident.sitio }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-muted-foreground text-xs">Resident Since</p>
                  <p class="font-medium text-foreground">{{ formatDate(resident.resident_since) }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="card bg-base-100 shadow-sm w-1/2">
            <div class="card-body">
              <p class="flex text-muted-foreground font-bold items-center gap-2">
                <svg
                  class="w-6 h-6 text-blue-400 dark:text-white"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    fill-rule="evenodd"
                    d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm9.408-5.5a1 1 0 1 0 0 2h.01a1 1 0 1 0 0-2h-.01ZM10 10a1 1 0 1 0 0 2h1v3h-1a1 1 0 1 0 0 2h4a1 1 0 1 0 0-2h-1v-4a1 1 0 0 0-1-1h-2Z"
                    clip-rule="evenodd"
                  />
                </svg>
                Status
              </p>
              <hr class="my-2 text-gray-200" />
              <div class="space-y-2">
                <div class="flex justify-center items-center gap-4">
                  <p class="text-muted-foreground">Voter Registration</p>
                  <div>
                    <p
                      class="badge badge-sm"
                      :class="{
                        'badge-success badge-soft': resident.voter === 1,
                        'badge-neutral': resident.voter === 0
                      }"
                    >
                      {{ resident.voter === 0 ? 'Not Registered' : 'Registered' }}
                    </p>
                  </div>
                </div>
                <div class="flex justify-center items-center gap-4">
                  <p class="text-muted-foreground">Senior Citizen</p>
                  <div>
                    <p
                      class="badge badge-sm"
                      :class="{
                        'badge-success badge-soft': getAge(resident.dob) >= 60,
                        'badge-neutral': getAge(resident.dob) < 60
                      }"
                    >
                      {{ getAge(resident.dob) >= 60 ? 'Yes' : 'No' }}
                    </p>
                  </div>
                </div>
                <div class="flex justify-center items-center gap-4">
                  <p class="text-muted-foreground">PWD</p>
                  <div>
                    <p
                      class="badge badge-sm"
                      :class="{
                        'badge-success badge-soft': resident.pwd === 1,
                        'badge-neutral': resident.pwd === 0
                      }"
                    >
                      {{ resident.pwd === 0 ? 'No' : 'Yes' }}
                    </p>
                  </div>
                </div>
                <div class="flex justify-center items-center gap-4">
                  <p class="text-muted-foreground">4Ps Beneficiary</p>
                  <div>
                    <p
                      class="badge badge-sm"
                      :class="{
                        'badge-success badge-soft': getBeneficiary(resident.benefits) === true,
                        'badge-neutral': getBeneficiary(resident.benefits) === false
                      }"
                    >
                      {{ getBeneficiary(resident.benefits) ? 'Yes' : 'No' }}
                    </p>
                  </div>
                </div>
                <div class="flex justify-center items-center gap-4">
                  <p class="text-muted-foreground">Vaccination</p>
                  <div>
                    <p
                      class="badge badge-sm"
                      :class="{
                        'badge-success badge-soft':
                          resident.vaccination_status === 'Fully Vaccinated',
                        'badge-warning badge-soft':
                          resident.vaccination_status === 'Partially Vaccinated',
                        'badge-neutral':
                          !resident.vaccination_status ||
                          resident.vaccination_status === 'Vaccinated'
                      }"
                    >
                      {{ resident.vaccination_status || 'N/A' }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="card bg-base-100 shadow-sm">
          <div class="card-body">
            <p class="flex text-muted-foreground font-bold items-center gap-2">
              <svg
                class="w-6 h-6 text-blue-400 dark:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  fill-rule="evenodd"
                  d="M12 6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm-1.5 8a4 4 0 0 0-4 4 2 2 0 0 0 2 2h7a2 2 0 0 0 2-2 4 4 0 0 0-4-4h-3Zm6.82-3.096a5.51 5.51 0 0 0-2.797-6.293 3.5 3.5 0 1 1 2.796 6.292ZM19.5 18h.5a2 2 0 0 0 2-2 4 4 0 0 0-4-4h-1.1a5.503 5.503 0 0 1-.471.762A5.998 5.998 0 0 1 19.5 18ZM4 7.5a3.5 3.5 0 0 1 5.477-2.889 5.5 5.5 0 0 0-2.796 6.293A3.501 3.501 0 0 1 4 7.5ZM7.1 12H6a4 4 0 0 0-4 4 2 2 0 0 0 2 2h.5a5.998 5.998 0 0 1 3.071-5.238A5.505 5.505 0 0 1 7.1 12Z"
                  clip-rule="evenodd"
                />
              </svg>

              Family Members
            </p>
            <hr class="my-2 text-gray-200" />
            <table class="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Age</th>
                  <th>Relationship to Family Head</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in family" :key="r.resident_id">
                  <td class="capitalize">{{ r.full_name }}</td>
                  <td>
                    <div
                      class="badge badge-outline badge-sm"
                      :class="{
                        'badge-secondary': r.family_type === 'Head',
                        'badge-info': r.family_type === 'Member'
                      }"
                    >
                      {{ r.family_type }}
                    </div>
                  </td>
                  <td>{{ getAge(r.dob) }}</td>
                  <td>{{ r.relationship_to_family_head ? r.relationship_to_family_head : '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div
          class="card bg-base-100 shadow-sm" 
        >
          <div class="card-body">
            <p class="flex text-muted-foreground font-bold items-center gap-2">
              <svg
                class="w-6 h-6 text-blue-400 dark:text-white"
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
                  stroke-width="2"
                  d="M5 7h14M5 12h14M5 17h10"
                />
              </svg>

              Tags
            </p>
            <hr class="my-2 text-gray-200" />
            <div class="flex flex-wrap justify-center gap-2">
              <span
                v-for="(tag, index) in parsedTags"
                :key="index"
                class="badge badge-outline px-3 py-1 text-sm"
                :class="getTagColor(tag)"
              >
                {{ tag }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <RemarksModal ref="remarksModalRef" @remarks-saved="onRemarksSaved" />
  <MoreDialog ref="moreDialogRef" />
   <Snackbar ref="snackbar" />
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { computed, onMounted, ref } from 'vue'
import { useResidents } from '../../../../composables/useResidents'
import { useRemarks } from '../../../../composables/useRemarks'
import MoreDialog from './MoreDialog.vue'
import RemarksModal from './RemarksModal.vue'
import ConfirmDelete from '../../../../components/ConfirmDelete.vue'
import  Snackbar  from '../../../../components/SnackBar.vue'
import {useUsers} from '../../../../composables/useUsers'
import { useDashboard } from '../../../../composables/useDashboard'


const confirmModal = ref(null)
const currentUser = useUsers()
const snackbar = ref(null)
const route = useRoute()
const router = useRouter()
const { family,  fetchFamily, deleteResidentRecord } = useResidents()
const { countFamilyMembers, countVotersInFamily } = useDashboard()
const numberOfVotersInFamily = ref(0)
const numberOfFamilyMembers = ref(0)
const {remarks, fetchRemarks } = useRemarks()
const moreDialogRef = ref(null)
const remarksModalRef = ref(null)
const rawData = route.query.data ? JSON.parse(decodeURIComponent(route.query.data)) : {}
const resident = rawData || {}

function deleteModal() {
   confirmModal.value.open()
}


async function deleteResident(resident, done) {
  const currentUserId = currentUser.currentUser.value?.user_id
  const res = await deleteResidentRecord(resident,currentUserId)
  if (res.success) {
    snackbar.value.showSnackbar(
      `Resident deleted successfully!`,
      'success'
    )
    setTimeout(() => {
      router.push('/residents')
      done() 
    }, 2000)
  } else {
    done() 
  }
}

function getAge(dob) {
  if (!dob) return 'N/A'
  const birthDate = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

function getBeneficiary(benefits) {
  if (!benefits) return false
  return benefits.toLowerCase().includes('4ps')
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  const date = new Date(dateString)
  return date.toLocaleDateString(undefined, options)
}
const moreDialog = (row) => {
  moreDialogRef.value.open(row)
}

const parsedTags = computed(() => {
  if (!remarks.value.tags) return []
  return remarks.value.tags.split(',').map((tag) => tag.trim())
})

const getTagColor = (tag) => {
  if (tag.toLowerCase().includes('pending')) return 'badge-warning'
  if (tag.toLowerCase().includes('under investigation')) return 'badge-accent'
  if (tag.toLowerCase().includes('hearing')) return 'badge-success'
  if (tag.toLowerCase().includes('mediation')) return 'badge-primary'
  if (tag.toLowerCase().includes('withdrawn')) return 'badge-neutral'
  if (tag.toLowerCase().includes('referred')) return 'badge-info'
  if (tag.toLowerCase().includes('settled')) return 'badge-success'
  if (tag.toLowerCase().includes('reported')) return 'badge-secondary'
  return 'badge-ghost'
}
const setRemarks = (row) => {
 
  remarksModalRef.value.open(row.resident_id)
}

const onRemarksSaved = (id) => {
  fetchRemarks(id)
}

function getDeleteMessage(resident) {
  if (!resident) return 'This action cannot be undone.'

  let baseMsg = '';

  if(resident.family_type === 'Member'){
    return `${baseMsg}This action cannot be undone. Are you sure you want to delete this resident?`
  }

  if (resident.household_type === 'Head' && resident.family_type === 'Head') {
    return `${baseMsg} This resident is the head of both a household and a family. Deleting will also remove all related members.`
  }

  if (resident.household_type === 'Head') {
    return `${baseMsg} This resident is the head of a household. Deleting will also remove all members of that household.`
  }

  if (resident.family_type === 'Head') {
    return `${baseMsg} This resident is the head of a family. Deleting will also remove all members of that family.`
  }

  return baseMsg
}
onMounted(() => {
  fetchFamily(resident.resident_id)
  fetchRemarks(resident.resident_id)
  getCountFamilyMembers()
  getCountVotersInFamily()
})

const getCountFamilyMembers = async () => {
  numberOfFamilyMembers.value = await countFamilyMembers(resident.family_id)
  return numberOfFamilyMembers
}

const getCountVotersInFamily = async () => {
   numberOfVotersInFamily.value = await countVotersInFamily(resident.family_id)
   return numberOfVotersInFamily
}


</script>
