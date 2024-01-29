import { useEffect, useState } from 'react';

export function useMountTransition() {
  const [isOpen, setIsOpen] = useState(false);
  const [delayed1, setDelayed1] = useState(false);
  const [delayed2, setDelayed2] = useState(false);

  useEffect(() => {
    const timeout1 = setTimeout(() => setDelayed1(isOpen), 10);
    const timeout2 = setTimeout(() => setDelayed2(isOpen), 250);

    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  });

  const isMounted = isOpen || delayed2;
  const isActive = isOpen && delayed1;

  return {
    isActive,
    isMounted,
    setIsOpen,
  };
}
