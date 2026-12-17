/**
 * Labeled input styled with the design tokens.
 * @param {{label: string, id: string} & import("react").InputHTMLAttributes<HTMLInputElement>} props
 * @returns {JSX.Element}
 */
const FormInput = ({ label, id, ...inputProps }) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="text-sm font-medium text-ink-black">
      {label}
    </label>
    <input
      id={id}
      {...inputProps}
      className="rounded-control border border-bone bg-paper-white px-5 py-3.5 text-base text-ink-black placeholder:text-driftwood focus:outline-2 focus:outline-offset-4 focus:outline-harvest-flame"
    />
  </div>
);

export default FormInput;
