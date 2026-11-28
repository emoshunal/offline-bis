import { faker } from "@faker-js/faker";

// We maintain household + family grouping during generation
let currentHousehold = null;
let familyGroups = [];

export async function generateDummyResidents(amount = 200) {
    for (let i = 0; i < amount; i++) {

        // --- If no household OR random chance, start a new household ---
        const newHousehold =
            currentHousehold === null || faker.number.int({ min: 1, max: 6 }) === 1;

        if (newHousehold) {
            currentHousehold = faker.number.int({ min: 1000, max: 9999 });

            // create 1–3 families inside this household
            const familyCount = faker.number.int({ min: 1, max: 3 });
            familyGroups = [];

            for (let f = 0; f < familyCount; f++) {
                familyGroups.push({
                    family_id: faker.number.int({ min: 2000, max: 9999 }),
                    hasHead: false,
                });
            }
        }

        // --- Random pick family for this resident ---
        const family = faker.helpers.arrayElement(familyGroups);

        // --- Determine if Head or Member ---

        let household_type = "Member";
        let family_type = "Member";

        // Household head only happens if household has no head yet
        const householdHeadAlreadyExists = familyGroups.some(f => f.hasHead);

        if (!householdHeadAlreadyExists) {
            household_type = "Head";
            family_type = "Head";
            family.hasHead = true;
        } else {
            // Family head logic per family (only 1 per family)
            if (!family.hasHead) {
                family_type = "Head";
                household_type = "Member";
                family.hasHead = true;
            }
        }

        // DOB + Age
        const dob = faker.date.birthdate({ min: 1, max: 90, mode: "age" });
        const age = new Date().getFullYear() - dob.getFullYear();

        const data = {
            household_id: currentHousehold,
            family_id: family.family_id,

            first_name: faker.person.firstName(),
            last_name: faker.person.lastName(),
            middle_name: faker.person.middleName(),
            suffix: faker.helpers.arrayElement(["", "Jr.", "Sr.", "III"]),
            age,
            dob: dob.toISOString().split("T")[0],

            gender: faker.helpers.arrayElement(["Male", "Female"]),
            pob: faker.location.city(),
            citizenship: "Filipino",
            marital_status: faker.helpers.arrayElement([
                "Single",
                "Married",
                "Widowed",
                "Separated",
            ]),
            pwd: faker.datatype.boolean() ? 1 : 0,
            voter: faker.datatype.boolean() ? 1 : 0,

            residency_status: "Permanent",
            residency_status_other: "",
            resident_since: faker.date.between({
                from: "1990-01-01",
                to: "2020-01-01",
            }).toISOString().split("T")[0],

            house_no_st: faker.location.streetAddress(),
            sitio: faker.helpers.arrayElement(["1", "2", "3", "4", "5", "6", "7"]),
            phone: faker.phone.number("09#########"),
            soi: faker.helpers.arrayElement([
                "Employed",
                "Self-employed",
                "Farming",
                "Fishing",
                "Retired",
                "Unemployed",
                "None",
            ]),

            income: faker.number.int({ min: 1000, max: 20000 }),

            // NEW LOGIC
            household_type,
            family_type,

            relationship_to_household_head:
                household_type === "Member"
                    ? faker.helpers.arrayElement([
                        "Child",
                        "Sibling",
                        "Spouse",
                        "Parent",
                        "Relative",
                    ])
                    : "",

            relationship_to_family_head:
                family_type === "Member"
                    ? faker.helpers.arrayElement([
                        "Child",
                        "Sibling",
                        "Spouse",
                        "Parent",
                        "Relative",
                    ])
                    : "",

            added_by_user_id: 1,

            housing_type:
                household_type === "Head"
                    ? faker.helpers.arrayElement([
                        "Concrete",
                        "Wood",
                        "Mixed",
                        "Apartment",
                        "Informal Settlement",
                    ])
                    : "",

            ownership_status:
                household_type === "Head"
                    ? faker.helpers.arrayElement([
                        "Owned",
                        "Owned-Amortized",
                        "Renting",
                        "Rent-Free",
                        "Informal Settler",
                    ])
                    : "",

            vaccination_status: faker.helpers.arrayElement([
                "Fully vaccinated",
                "Partially vaccinated",
                "Unvaccinated",
            ]),

            water_system_status:
                household_type === "Head"
                    ? faker.helpers.arrayElement(["Level I", "Level II", "Level III"])
                    : "",

            benefits: faker.helpers.arrayElement([
                "4Ps",
                "DSWD",
                "Senior",
                "None",
            ]),

            tags: faker.helpers.arrayElement([
                "Settled",
                "Under Investigation",
                "Initial Interview",
                "Mediation Scheduled",
                "Mediation Ongoing",
                "Protection Order Issued",
                "Reported as theft",
                "Pending",
                "Under mediation",
                "Referred to PNP-WCPD",
                "Referred to DSWD",
                "Withdrawn",
                "",
            ]),
        };

        console.log("Inserting:", data);

        // CALL YOUR IPC HANDLER HERE
        const res = await window.api.addResident(data);

        console.log("Inserted resident:", res);
    }

    console.log("DONE inserting dummy residents!");
}
