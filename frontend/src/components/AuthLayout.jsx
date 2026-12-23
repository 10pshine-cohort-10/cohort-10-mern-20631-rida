/**
 * Shared card layout for the login and signup pages.
 * @param {{title: string, subtitle: string, footer: import("react").ReactNode, children: import("react").ReactNode}} props
 * @returns {JSX.Element}
 */
const AuthLayout = ({ title, subtitle, footer, children }) => (
  <main className="flex min-h-screen items-center justify-center px-4 py-10">
    <div className="w-full max-w-md rounded-card bg-paper-white p-8 shadow-card sm:p-10">
      <p className="text-sm font-semibold uppercase text-harvest-flame">
        Notes App
      </p>
      <h1 className="mt-2 text-3xl font-medium">{title}</h1>
      <p className="mt-2 text-warm-stone">{subtitle}</p>
      <div className="mt-8">{children}</div>
      <p className="mt-6 text-center text-sm text-warm-stone">{footer}</p>
    </div>
  </main>
);

export default AuthLayout;
