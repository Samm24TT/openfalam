import type { Metadata } from "next";
import {
  InformationPage,
  repositoryFiles,
  repositoryUrl,
  ResourceLinks,
} from "../../features/project/information-page";

export const metadata: Metadata = { title: "About | OpenFalam" };

export default function AboutPage() {
  return (
    <InformationPage
      title="About OpenFalam"
      lead="OpenFalam is a free, open-source Falam–English dictionary and linguistic dataset. It helps preserve and support Falam, makes verified information freely accessible, and provides reusable data for future language technologies."
    >
      <section aria-labelledby="scope-heading">
        <h2 id="scope-heading" className="text-xl font-semibold tracking-tight">
          Dictionary scope
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          The site supports lookup in both directions for standard written
          Falam. It can display verified alternative spellings, multiple
          meanings with parts of speech, and bilingual examples. The first
          verified entries and official dataset download are pending linguistic
          review and release approval.
        </p>
      </section>

      <section aria-labelledby="licenses-heading">
        <h2
          id="licenses-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Licenses
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">
          Original dictionary data is dedicated under CC0 1.0 without mandatory
          attribution. Source code uses MIT. Original project documentation uses
          CC BY 4.0 with credit to OpenFalam Contributors. Third-party materials
          retain their applicable licenses and notices.
        </p>
        <ResourceLinks
          links={[
            ["Dataset license (CC0 1.0)", `${repositoryFiles}/data/LICENSE`],
            ["Source code license (MIT)", `${repositoryFiles}/LICENSE`],
            [
              "Documentation license (CC BY 4.0)",
              `${repositoryFiles}/docs/LICENSE`,
            ],
          ]}
        />
      </section>

      <section aria-labelledby="project-links-heading">
        <h2
          id="project-links-heading"
          className="text-xl font-semibold tracking-tight"
        >
          Project resources
        </h2>
        <ResourceLinks
          links={[
            ["OpenFalam repository", repositoryUrl],
            ["Contribution guide", `${repositoryFiles}/CONTRIBUTING.md`],
            [
              "Security reporting instructions",
              `${repositoryFiles}/SECURITY.md`,
            ],
            ["Code of conduct", `${repositoryFiles}/CODE_OF_CONDUCT.md`],
          ]}
        />
      </section>
    </InformationPage>
  );
}
