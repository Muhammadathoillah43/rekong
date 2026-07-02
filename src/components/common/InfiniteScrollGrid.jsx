import { useState, useCallback } from 'react';

const INITIAL_COUNT = 15;
const INCREMENT = 10;
const SCROLL_THRESHOLD = 150;

const InfiniteScrollGrid = ({
  items,
  children,
  className = '',
  gridClassName = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4',
}) => {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  const handleScroll = useCallback(
    (e) => {
      const { scrollTop, clientHeight, scrollHeight } = e.target;
      if (
        scrollHeight - scrollTop <= clientHeight + SCROLL_THRESHOLD &&
        visibleCount < items.length
      ) {
        setVisibleCount((prev) => prev + INCREMENT);
      }
    },
    [visibleCount, items.length],
  );

  const displayed = items.slice(0, visibleCount);

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 scrollbar-hide bg-zinc-900/10 pb-32 overscroll-contain ${className}`}
      onScroll={handleScroll}
    >
      <div className={gridClassName}>{children(displayed)}</div>
    </div>
  );
};

export default InfiniteScrollGrid;
