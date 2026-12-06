type DatasetRelease = {
  version: string;
  artifactPath: `/${string}.json`;
};

export function DatasetDownload({
  release,
  basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "",
}: {
  release?: DatasetRelease;
  basePath?: string;
}) {
  return (
    <section aria-labelledby="download-heading" className="wrap-anywhere">
      <h2
        id="download-heading"
        className="text-xl font-semibold tracking-tight"
      >
        Download
      </h2>
      {release ? (
        <>
          <p className="mt-2 max-w-prose leading-relaxed">
            Dataset version {release.version} is available under CC0 1.0.
          </p>
          <a
            className="mt-3 inline-flex min-h-11 items-center rounded-control border border-accent bg-accent px-4 py-2 text-sm font-semibold text-canvas underline-offset-4 hover:underline"
            download={`openfalam-dataset-${release.version}.json`}
            href={`${basePath}${release.artifactPath}`}
          >
            Download dataset JSON
          </a>
        </>
      ) : (
        <>
          <p className="mt-2 font-semibold">First release pending</p>
          <p className="mt-1 max-w-prose leading-relaxed">
            The official JSON download will be available after linguistic review
            and release approval. The site uses a public development snapshot
            for search.
          </p>
        </>
      )}
    </section>
  );
}
