import type { ViewMutationRecord } from "@tiptap/pm/view";

const CONTENT = "[data-node-view-content-react]";
const BOUNDARY = `${CONTENT}, .react-renderer`;

const isContentSplit = (target: Node) =>
  target instanceof Element &&
  [...target.children].filter((child) => child.matches(CONTENT)).length > 1;

export const ignoreWrapperMutation = ({
  mutation,
}: {
  mutation: ViewMutationRecord;
}) => {
  if (mutation.type === "selection") {
    return false;
  }
  const { target } = mutation;
  const element = target instanceof Element ? target : target.parentElement;
  const boundary = element?.closest(BOUNDARY);
  if (boundary?.matches(CONTENT)) {
    return mutation.type === "attributes" && boundary === target;
  }
  return !(mutation.type === "childList" && isContentSplit(target));
};
