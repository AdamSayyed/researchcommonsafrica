import { researchFields } from "@/lib/research-fields";
export default function ResearchField({
  initial = "",
  filter = false,
}: {
  initial?: string;
  filter?: boolean;
}) {
  return (
    <label>
      Research field
      <select name="field" required={!filter} defaultValue={initial}>
        <option value="">
          {filter ? "All research fields" : "Choose a research field"}
        </option>
        {initial && !researchFields.includes(initial) && (
          <option value={initial}>{initial} (existing field)</option>
        )}
        {researchFields.map((field) => (
          <option key={field}>{field}</option>
        ))}
      </select>
    </label>
  );
}
