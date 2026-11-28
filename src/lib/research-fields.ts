import { interests } from "./interests";
export const researchFields = [
  ...new Set([
    ...interests,
    "Geophysics",
    "Earth sciences",
    "Engineering",
    "Social sciences",
    "Humanities",
    "Other / interdisciplinary",
  ]),
].sort();
