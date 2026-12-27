import { useEffect } from "react";

export const useRootAttribute = (name: string, value: string | undefined) => {
  useEffect(() => {
    const root = document.documentElement;
    if (value === undefined) {
      root.removeAttribute(name);
    } else {
      root.setAttribute(name, value);
    }
    return () => root.removeAttribute(name);
  }, [name, value]);
};
