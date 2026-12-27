"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { useCallback, useMemo } from "react";

import { CopyButton } from "@/components/copy-button";
import { getIconForPackageManager } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { COLORS, PRESETS } from "@/constants/presets";
import type { PackageManager } from "@/hooks/use-package-manager";
import { usePackageManager } from "@/hooks/use-package-manager";
import {
  presetCommandKind,
  presetLabel,
  usePresetChoice,
  usePresetColor,
  withPreset,
} from "@/hooks/use-preset-choice";
import {
  REGISTRY_BASES,
  hasRegistryItemUrl,
  useRegistryBase,
  withRegistryBase,
} from "@/hooks/use-registry-base";
import type { Event } from "@/lib/events";
import { cn } from "@/lib/utils";

const triggerClass =
  "h-7 shrink-0 gap-1 rounded-md px-1.5 text-xs has-[>svg]:px-1.5 font-medium text-muted-foreground hover:text-foreground";

const Choices = <T extends string | null>({
  onSelect,
  options,
  value,
}: {
  onSelect: (value: T) => void;
  options: { label: string; value: T }[];
  value: T;
}) =>
  options.map((option) => (
    <DropdownMenuItem
      key={option.value ?? "none"}
      onSelect={() => onSelect(option.value)}
      sound="click"
    >
      {option.label}
      {option.value === value ? (
        <CheckIcon aria-hidden className="ml-auto" />
      ) : null}
    </DropdownMenuItem>
  ));

export const CodeBlockCommand = ({
  __npm__,
  __yarn__,
  __pnpm__,
  __bun__,
  className,
  copyEvent = "copy_npm_command",
}: {
  __npm__?: string;
  __yarn__?: string;
  __pnpm__?: string;
  __bun__?: string;
  className?: string;
  copyEvent?: Event["name"];
}) => {
  const [packageManager, setPackageManager] = usePackageManager();
  const [registryBase, setRegistryBase] = useRegistryBase();

  const [preset, setPreset] = usePresetChoice();
  const [color, setColor] = usePresetColor();

  const presetKind = presetCommandKind(__npm__ ?? "");
  const hasBaseSwitch =
    hasRegistryItemUrl(__npm__ ?? "") ||
    (presetKind === "item" && preset !== "default");

  const hasSwitch = hasBaseSwitch || Boolean(presetKind);

  const commandTabs = useMemo(() => {
    const tabs = {
      bun: __bun__,
      npm: __npm__,
      pnpm: __pnpm__,
      yarn: __yarn__,
    };

    return Object.fromEntries(
      Object.entries(tabs).map(([key, value]) => {
        if (!value) {
          return [key, value];
        }
        const chosen = presetKind
          ? withPreset(value, { base: registryBase, color, preset })
          : value;
        return [
          key,
          hasBaseSwitch ? withRegistryBase(chosen, registryBase) : chosen,
        ];
      })
    ) as typeof tabs;
  }, [
    __npm__,
    __pnpm__,
    __yarn__,
    __bun__,
    color,
    hasBaseSwitch,
    preset,
    presetKind,
    registryBase,
  ]);

  const activeBase = REGISTRY_BASES.find((base) => base.value === registryBase);

  const handlePackageManagerChange = useCallback(
    (value: string) => setPackageManager(value as PackageManager),
    [setPackageManager]
  );

  const copyValue = useMemo(
    () => commandTabs[packageManager] || "",
    [commandTabs, packageManager]
  );

  const presetChoices = (
    <Choices
      onSelect={setPreset}
      options={PRESETS.map((item) => ({ label: item.label, value: item.name }))}
      value={preset}
    />
  );
  const colorChoices = (
    <Choices
      onSelect={setColor}
      options={[
        { label: "Preset color", value: null },
        ...COLORS.map((item) => ({ label: item.label, value: item.name })),
      ]}
      value={color}
    />
  );
  const baseChoices = (
    <Choices
      onSelect={setRegistryBase}
      options={REGISTRY_BASES.map((base) => ({
        label: base.label,
        value: base.value,
      }))}
      value={registryBase}
    />
  );

  return (
    <div
      className={cn(
        "relative rounded-xl border border-border/60 bg-muted/50 p-1 text-sm",
        className
      )}
    >
      <Tabs
        className="gap-0"
        onValueChange={handlePackageManagerChange}
        value={packageManager}
      >
        <div className="flex h-9 items-center gap-2 pr-10 pl-2">
          <TabsList className="gap-0.5 rounded-none bg-transparent p-0 [&_svg]:me-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
            <span className={cn("flex", hasSwitch && "max-sm:hidden")}>
              {getIconForPackageManager(packageManager)}
            </span>

            {Object.entries(commandTabs).map(([key]) => (
              <TabsTrigger
                key={key}
                className={cn(
                  "h-7 rounded-md border border-transparent px-2.5 text-xs data-[state=active]:border-border/60 data-[state=active]:bg-background data-[state=active]:shadow-none dark:data-[state=active]:border-border/60 dark:data-[state=active]:bg-background",
                  hasSwitch && "max-sm:px-2"
                )}
                sound="tabSwitch"
                value={key}
              >
                {key}
              </TabsTrigger>
            ))}
          </TabsList>
          {presetKind && (
            <DropdownMenu sounds>
              <DropdownMenuTrigger asChild>
                <Button
                  className={cn(triggerClass, "ml-auto max-sm:hidden")}
                  size="sm"
                  variant="ghost"
                >
                  {presetLabel(preset, presetKind === "theme" ? color : null)}
                  <ChevronDownIcon aria-hidden className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-36"
                collisionPadding={8}
              >
                {presetChoices}
                {presetKind === "theme" ? (
                  <>
                    <DropdownMenuSeparator />
                    {colorChoices}
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {hasBaseSwitch && (
            <DropdownMenu sounds>
              <DropdownMenuTrigger asChild>
                <Button
                  className={cn(
                    triggerClass,
                    presetKind ? "max-sm:hidden" : "ml-auto"
                  )}
                  size="sm"
                  variant="ghost"
                >
                  <span className="sm:hidden">{activeBase?.short}</span>
                  <span className="max-sm:hidden">{activeBase?.label}</span>
                  <ChevronDownIcon aria-hidden className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-32"
                collisionPadding={8}
              >
                {baseChoices}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {presetKind && (
            <DropdownMenu sounds>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label="Install options"
                  className={cn(triggerClass, "ml-auto sm:hidden")}
                  size="sm"
                  variant="ghost"
                >
                  <SlidersHorizontalIcon aria-hidden className="size-3.5" />
                  <ChevronDownIcon aria-hidden className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-40"
                collisionPadding={8}
              >
                <DropdownMenuLabel>Preset</DropdownMenuLabel>
                {presetChoices}
                {presetKind === "theme" ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Color</DropdownMenuLabel>
                    {colorChoices}
                  </>
                ) : null}
                {hasBaseSwitch ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Base</DropdownMenuLabel>
                    {baseChoices}
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="no-scrollbar overflow-x-auto rounded-lg border border-border/60 bg-card dark:bg-background/60 text-card-foreground">
          {Object.entries(commandTabs).map(([key, value]) => (
            <TabsContent key={key} className="mt-0 px-4 py-3.5" value={key}>
              <pre>
                <code
                  data-slot="code-block"
                  data-language="bash"
                  className="font-mono text-sm/none"
                >
                  {value?.split("\n").map((line, index) => (
                    <span key={index} className="block">
                      <span className="select-none">$ </span>
                      {line}
                    </span>
                  ))}
                </code>
              </pre>
            </TabsContent>
          ))}
        </div>
      </Tabs>
      <CopyButton
        className="absolute top-2 right-2 z-10 size-7 rounded-md opacity-70 hover:opacity-100 focus-visible:opacity-100"
        value={copyValue}
        event={copyEvent}
      />
    </div>
  );
};
