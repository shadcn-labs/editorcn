import { decodeConfig, themeItem } from "@/lib/custom-theme";

export const GET = async (
  _request: Request,
  { params }: RouteContext<"/r/custom/[config]">
) => {
  const { config } = await params;
  const decoded = config.endsWith(".json")
    ? decodeConfig(config.slice(0, -".json".length))
    : null;
  if (!decoded) {
    return Response.json({ error: "Invalid theme config" }, { status: 400 });
  }
  return Response.json(themeItem(decoded), {
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
};
