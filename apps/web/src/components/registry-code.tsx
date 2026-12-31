"use client";

import { useEffect, useState } from "react";

import { ComponentCode } from "@/components/component-code";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface RegistryCodeFile {
  content: string;
  highlighted: string;
  language: string;
  path: string;
}

const loadFiles = async (
  name: string,
  signal: AbortSignal
): Promise<RegistryCodeFile[]> => {
  const response = await fetch(`/api/registry-code/${name}`, { signal });
  if (!response.ok) {
    throw new Error(`Couldn't load the code for ${name}`);
  }
  return response.json();
};

export const RegistryCode = ({ name }: { name: string }) => {
  const [files, setFiles] = useState<RegistryCodeFile[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setFailed(false);
      setFiles(undefined);
      try {
        const loaded = await loadFiles(name, controller.signal);
        if (!controller.signal.aborted) {
          setFiles(loaded);
        }
      } catch {
        if (!controller.signal.aborted) {
          setFailed(true);
        }
      }
    };
    load();
    return () => controller.abort();
  }, [attempt, name]);

  if (failed) {
    return (
      <div
        className="flex h-[32rem] flex-col items-center justify-center gap-3 text-sm text-muted-foreground"
        role="alert"
      >
        Couldn&apos;t load the code.
        <Button
          onClick={() => setAttempt((current) => current + 1)}
          size="sm"
          variant="outline"
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!files) {
    return (
      <div aria-busy="true" aria-label="Loading code" className="space-y-2">
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-[32rem] w-full" />
      </div>
    );
  }

  return (
    <Tabs defaultValue={files[0].path}>
      <TabsList className="h-auto flex-wrap justify-start">
        {files.map((file) => (
          <TabsTrigger
            key={file.path}
            className="flex-none font-mono text-xs"
            value={file.path}
          >
            {file.path.split("/").pop()}
          </TabsTrigger>
        ))}
      </TabsList>
      {files.map((file) => (
        <TabsContent key={file.path} className="pt-2" value={file.path}>
          <ComponentCode
            className="mx-0 mt-0 md:mx-0 [&>figcaption]:pr-12 [&>pre]:max-h-[32rem]"
            code={file.content}
            highlightedCode={file.highlighted}
            language={file.language}
            title={file.path}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
};
