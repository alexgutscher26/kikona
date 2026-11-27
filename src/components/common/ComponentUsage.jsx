import { useEffect, useState } from 'react';
import { USAGE_ENABLED, fetchUsage, recordUsage } from '../../utils/usage';
import '../../css/component-usage.css';

const ComponentUsage = ({ path }) => {
  const [views, setViews] = useState(null);

  useEffect(() => {
    if (!USAGE_ENABLED || !path) return undefined;
    let active = true;
    const load = async () => {
      const counted = await recordUsage(path);
      const value = counted ?? (await fetchUsage(path));
      if (active && value !== null) setViews(value);
    };
    load();
    return () => {
      active = false;
    };
  }, [path]);

  if (!USAGE_ENABLED || views === null) return null;

  return (
    <span
      className="component-usage"
      title="Aggregate component views. No cookies, accounts or personal data are stored."
    >
      {views.toLocaleString()} views
    </span>
  );
};

export default ComponentUsage;
