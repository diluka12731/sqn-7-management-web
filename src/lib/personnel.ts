export interface Personnel {
  svcNo: string;
  rank: string;
  name: string;
  field?: string; 
  photoUrl?: string; 
  comLevel?: string; 
}

export interface PersonnelData {
  [category: string]: Personnel[];
}


export const personnelData: PersonnelData = {
};

export function getAllPersonnelNames(): string[] {
  const allNames: string[] = [];
  Object.values(personnelData).forEach((categoryPersonnel) => {
    categoryPersonnel.forEach((person) => {
      allNames.push(person.name);
    });
  });
  return allNames;
}

export function getPersonnelByName(name: string): Personnel | undefined {
  for (const categoryPersonnel of Object.values(personnelData)) {
    const person = categoryPersonnel.find((p) => p.name === name);
    if (person) return person;
  }
  return undefined;
}

export function getCategoryByPersonnelName(name: string): string | undefined {
  for (const [category, categoryPersonnel] of Object.entries(personnelData)) {
    if (categoryPersonnel.some((p) => p.name === name)) {
      return category;
    }
  }
  return undefined;
}

export function getPersonnelWithField(
  name: string
): (Personnel & { field: string }) | undefined {
  for (const [category, categoryPersonnel] of Object.entries(personnelData)) {
    const person = categoryPersonnel.find((p) => p.name === name);
    if (person) {
      return { ...person, field: category };
    }
  }
  return undefined;
}
