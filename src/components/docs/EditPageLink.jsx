import { TbBrandGithub } from 'react-icons/tb';

const REPOSITORY = 'https://github.com/kinora-ui/kinora/blob/main';

/**
 * Links a docs page to the file that renders it. Every docs page is a single file in `src/docs`,
 * so the path is the whole mapping — no generated lookup table to keep in sync.
 */
const EditPageLink = ({ file }) => {
  if (!file) return null;

  return (
    <div className="docs-page-actions">
      <a
        className="docs-page-action"
        href={`${REPOSITORY}/${file}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Edit ${file} on GitHub`}
      >
        <TbBrandGithub aria-hidden="true" />
        <span>Edit this page</span>
      </a>
    </div>
  );
};

export default EditPageLink;
