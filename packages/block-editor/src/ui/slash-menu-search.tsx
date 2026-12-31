import * as React from "react";

import { cn } from "./utils";

export type SlashMenuSearchProps = React.HTMLAttributes<HTMLDivElement>;

const SlashMenuSearch = React.forwardRef<HTMLDivElement, SlashMenuSearchProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "block-editor-slash-menu-search flex ec-block-editor-slash-menu-search shrink-0 items-center [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
);
SlashMenuSearch.displayName = "SlashMenuSearch";

export { SlashMenuSearch };
