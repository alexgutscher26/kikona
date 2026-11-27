import useScrollToTop from '../../hooks/useScrollToTop';
import CopyPageButton from '../../docs/CopyPageButton';
import EditPageLink from './EditPageLink';

/**
 * Shell for every MDX documentation page: scrolls to the top on navigation, renders the page header
 * with the copy and edit actions, and leaves the body to the MDX file.
 */
const DocPage = ({ title, source, className = '', children }) => {
  useScrollToTop();

  return (
    <section className={`docs-section${className ? ` ${className}` : ''}`}>
      <div className="docs-page-header">
        <h1 className="docs-title">{title}</h1>
        <div className="docs-page-header-actions">
          <CopyPageButton />
          <EditPageLink file={source} />
        </div>
      </div>
      {children}
    </section>
  );
};

export default DocPage;
