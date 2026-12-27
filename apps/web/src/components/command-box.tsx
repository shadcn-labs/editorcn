"use client";

import { motion } from "motion/react";
import { useRef } from "react";

import { CopyButton } from "@/components/copy-button";
import { getIconForPackageManager } from "@/components/icons";
import { RegistryAddButton } from "@/components/registry-add-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TextFlip } from "@/components/ui/text-flip";
import { PACKAGE_RUNNERS } from "@/constants/package-managers";
import { SITE } from "@/constants/site";
import type { PackageManager } from "@/hooks/use-package-manager";
import { usePackageManager } from "@/hooks/use-package-manager";
import { usePresetCommand } from "@/hooks/use-preset-choice";
import { cn } from "@/lib/utils";

import registry from "../../public/r/registry.json";

const pmCommands = PACKAGE_RUNNERS;

const registryItemNames = registry.items
  .map((item) => item.name)
  .toSorted((a, b) =>
    a.localeCompare(b, "en", {
      sensitivity: "base",
    })
  );

export const CommandBox = ({ className }: { className?: string }) => {
  const [packageManager, setPackageManager] = usePackageManager();
  const presetCommand = usePresetCommand();

  const currentItemRef = useRef(registryItemNames[0]);

  return (
    <div
      className={cn(
        "relative rounded-xl border border-border/60 bg-muted/50 p-1 text-sm",
        className
      )}
    >
      <Tabs
        className="gap-0"
        onValueChange={(value: string) => {
          setPackageManager(value as PackageManager);
        }}
        value={packageManager}
      >
        <div className="flex h-9 items-center gap-2 pr-20 pl-2 sm:pr-28">
          <TabsList className="gap-0.5 rounded-none bg-transparent p-0 [&_svg]:me-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
            {getIconForPackageManager(packageManager)}

            {Object.entries(pmCommands).map(([key]) => (
              <TabsTrigger
                key={key}
                className="h-7 rounded-md border border-transparent px-2.5 text-xs data-[state=active]:border-border/60 data-[state=active]:bg-background data-[state=active]:shadow-none dark:data-[state=active]:border-border/60 dark:data-[state=active]:bg-background"
                sound="tabSwitch"
                value={key}
              >
                {key}
              </TabsTrigger>
            ))}
          </TabsList>
          {presetCommand.label ? (
            <span className="ml-auto truncate text-xs text-muted-foreground max-sm:hidden">
              {presetCommand.label} preset
            </span>
          ) : null}
        </div>
        <pre className="overflow-hidden rounded-lg border border-border/60 bg-card dark:bg-background/60 px-4 py-3.5 text-card-foreground">
          <code
            data-language="bash"
            className="text-left block font-mono text-sm text-muted-foreground max-sm:leading-6"
          >
            {Object.entries(pmCommands).map(([key, command]) => (
              <TabsContent key={key} value={key} asChild>
                <span className="block sm:inline-block">
                  <span className="select-none">$ </span>
                  {command} shadcn add{" "}
                  <span className="select-none sm:hidden" aria-hidden="true">
                    \
                  </span>
                </span>
              </TabsContent>
            ))}

            <span>{SITE.REGISTRY}/</span>

            <TextFlip
              className="text-foreground"
              as={motion.span}
              variants={{
                animate: { opacity: 1, y: 0 },
                exit: { opacity: 0, y: 12 },
                initial: { opacity: 0, y: -12 },
              }}
              interval={1.5}
              onIndexChange={(index: number) => {
                currentItemRef.current = registryItemNames[index];
              }}
            >
              {registryItemNames}
            </TextFlip>
          </code>
        </pre>
      </Tabs>

      <RegistryAddButton
        registry={SITE.REGISTRY}
        className="absolute top-2 right-10 z-10 w-7 h-7 sm:w-auto gap-1.5 rounded-md border-none px-2 opacity-70 hover:opacity-100 focus-visible:opacity-100 [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5"
        variant="ghost"
        size="sm"
      />

      <CopyButton
        className="absolute top-2 right-2 z-10 size-7 rounded-md opacity-70 hover:opacity-100 focus-visible:opacity-100"
        value={() =>
          presetCommand.apply(
            `${pmCommands[packageManager]} shadcn@latest add ${SITE.REGISTRY}/${currentItemRef.current}`
          )
        }
        event="copy_npm_command"
      />
    </div>
  );
};
