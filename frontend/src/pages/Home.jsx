/**
 * Placeholder landing page that confirms the design tokens work.
 * @returns {JSX.Element}
 */
const Home = () => (
  <main className="mx-auto flex min-h-screen max-w-[1200px] items-center justify-center p-6">
    <div className="rounded-card bg-paper-white p-10 shadow-card">
      <h1 className="text-3xl font-semibold">Notes App</h1>
      <p className="mt-2 text-warm-stone">Frontend setup complete.</p>
      <button className="mt-6 rounded-control bg-harvest-flame px-6 py-3 font-semibold text-paper-white shadow-button hover:brightness-90">
        Get started
      </button>
    </div>
  </main>
);

export default Home;
