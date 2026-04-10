import { useEffect, useCallback } from 'react';

const useAutoScroll = (ref, dependencies = []) => {
  const scrollToBottom = useCallback(() => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ref]);

  useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom, ...dependencies]);

  return { scrollToBottom };
};

export default useAutoScroll;