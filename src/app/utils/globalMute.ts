export const getGlobalMuted = () => localStorage.getItem("globalMuted") === "true" || true;
export const setGlobalMuted = (muted: boolean) => {
  localStorage.setItem("globalMuted", String(muted));
  window.dispatchEvent(new Event("globalMutedChange"));
};

