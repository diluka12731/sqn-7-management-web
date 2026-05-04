export const TOOL_STATE_CHANGE_EVENT = "tool-state-change";

export type ToolStateChangePayload = {
  type: "tool-taken" | "tool-returned";
  name: string;
  tool: string;
  timestamp: string;
};


export function dispatchToolStateChange(payload: ToolStateChangePayload) {
  if (typeof window === "undefined") return;
  const event = new CustomEvent(TOOL_STATE_CHANGE_EVENT, {
    detail: payload,
  });
  window.dispatchEvent(event);
}


export function onToolStateChange(
  callback: (payload: ToolStateChangePayload) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  const handler = (event: Event) => {
    if (event instanceof CustomEvent) {
      callback(event.detail as ToolStateChangePayload);
    }
  };

  window.addEventListener(TOOL_STATE_CHANGE_EVENT, handler);

  return () => {
    window.removeEventListener(TOOL_STATE_CHANGE_EVENT, handler);
  };
}
