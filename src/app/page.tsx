export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16 sm:px-12">
      <header>
        <h1 className="text-5xl font-bold tracking-tight text-teal-950 sm:text-7xl">
          OpenFalam
        </h1>
        <p className="mt-3 text-xl font-medium sm:text-2xl">
          Falam&ndash;English Dictionary
        </p>
      </header>
      <p className="mt-8 max-w-prose text-base leading-relaxed text-stone-700 sm:text-lg">
        OpenFalam is a free, open-source project to preserve and promote the
        Falam language through a dictionary and a reusable linguistic dataset.
      </p>
      <p className="mt-8 border-l-4 border-teal-700 pl-4 font-medium text-teal-950">
        The dictionary is under development.
      </p>
    </main>
  );
}
