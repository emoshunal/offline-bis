
export function flattenHouseholds(data) {
    const rows = []

    data.forEach(household => {
        household.families.forEach(family => {
            family.residents.forEach(resident => {
                rows.push({
                    household_id: household.household_id,
                    housing_type: household.housing_type,
                    ownership_status: household.ownership_status,
                    water_system_status: household.water_system_status,
                    family_id: family.family_id,
                    family_head_id: family.family_head_id,
                    resident_id: resident.resident_id,
                    first_name: resident.first_name,
                    last_name: resident.last_name,
                    middle_name: resident.middle_name,
                    gender: resident.gender,
                    dob: resident.dob,
                    benefits: resident.benefits,
                    household_type: resident.household_type,
                    family_type: resident.family_type,
                    relationship_to_household_head: resident.relationship_to_household_head,
                    relationship_to_family_head: resident.relationship_to_family_head,
                })
            })
        })
    })

    return rows
}
