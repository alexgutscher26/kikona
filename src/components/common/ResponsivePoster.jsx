const ResponsivePoster = ({ base, eager = false }) => {
  const value = String(base || '');
  const [pathname, query] = value.split('?');
  const poster = pathname.replace(/\.webp$/i, '');
  if (!poster) return null;
  const suffix = query ? `?${query}` : '';

  return (
    <picture className="responsive-poster" aria-hidden="true">
      <source type="image/avif" srcSet={`${poster}-480.avif${suffix} 1x, ${poster}.avif${suffix} 2x`} />
      <source type="image/webp" srcSet={`${poster}-480.webp${suffix} 1x, ${poster}.webp${suffix} 2x`} />
      <img
        src={`${poster}-480.webp${suffix}`}
        alt=""
        draggable="false"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
};

export default ResponsivePoster;
