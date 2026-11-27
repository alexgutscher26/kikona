import { Link } from 'react-router-dom';
import '../../css/breadcrumbs.css';

const Breadcrumbs = ({ items = [] }) => {
  const crumbs = items.filter(item => item?.name && item?.path);
  if (crumbs.length < 2) return null;

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map((item, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={`${item.path}-${index}`}>
              {last ? (
                <span aria-current="page">{item.name}</span>
              ) : (
                <Link to={item.path}>{item.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
