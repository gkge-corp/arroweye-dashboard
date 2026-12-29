import { useCallback, useEffect, useRef, useState } from "react";

export const useSidebarNavScroll = (startAtEnd: boolean) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isAtEnd, setIsAtEnd] = useState(false);

  const handleScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    setIsAtEnd(
      element.scrollTop + element.clientHeight >= element.scrollHeight - 1,
    );
  }, []);

  const toggleScroll = () => {
    const element = scrollRef.current;
    element?.scrollTo({
      top: isAtEnd ? 0 : element.scrollHeight,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const element = scrollRef.current;
    if (startAtEnd && element) element.scrollTop = element.scrollHeight;
  }, [startAtEnd]);

  return { scrollRef, isAtEnd, handleScroll, toggleScroll };
};
