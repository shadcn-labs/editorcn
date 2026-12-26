import { PRESETS } from "@/constants/presets";

export const PresetList = () => (
  <ul className="my-6 ml-6 list-disc">
    {PRESETS.filter((preset) => preset.name !== "default").map((preset) => (
      <li className="mt-2" key={preset.name}>
        <code className="bg-muted relative rounded-md px-[0.3rem] py-[0.2rem] font-mono text-[0.8rem] break-words">
          {preset.name}
        </code>
        : {preset.description}
      </li>
    ))}
  </ul>
);
