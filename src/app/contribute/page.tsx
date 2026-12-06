import type { Metadata } from "next";
import {
  InformationPage,
  repositoryFiles,
  repositoryUrl,
  ResourceLinks,
} from "../../features/project/information-page";

export const metadata: Metadata = { title: "Contribute | OpenFalam" };

export default function ContributePage() {
  return (
    <InformationPage
      title="Contribute to OpenFalam"
      lead="Help improve the dictionary by proposing original entries or corrections, or by contributing to the software and documentation."
    >
      <section aria-labelledby="linguistic-heading">
        <h2
          id="linguistic-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Propose dictionary material
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          Use a GitHub issue form for a proposal. Supply original material or
          document permission to dedicate it under CC0. Keep personal
          information out of public issues.
        </p>
        <p className="mt-2 max-w-prose leading-relaxed">
          The project owner checks language accuracy and provenance and decides
          which entries can be published. Technical validation checks the
          dataset structure separately from linguistic review.
        </p>
        <ResourceLinks
          links={[
            [
              "Propose a new dictionary entry",
              `${repositoryUrl}/issues/new?template=new-dictionary-entry.yml`,
            ],
            [
              "Suggest a dictionary correction",
              `${repositoryUrl}/issues/new?template=dictionary-correction.yml`,
            ],
            [
              "Linguistic contribution guide",
              `${repositoryFiles}/docs/LINGUISTIC_CONTRIBUTIONS.md`,
            ],
          ]}
        />
      </section>

      <section aria-labelledby="technical-heading">
        <h2
          id="technical-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Contribute code or documentation
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          Discuss changes in a GitHub issue, then open a focused pull request
          for technical review. The contribution guide explains the checks and
          applicable licenses.
        </p>
        <ResourceLinks
          links={[
            ["Contribution guide", `${repositoryFiles}/CONTRIBUTING.md`],
            ["OpenFalam repository", repositoryUrl],
          ]}
        />
      </section>
    </InformationPage>
  );
}
