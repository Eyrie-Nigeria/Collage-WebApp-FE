const profileChangedEvent = "college:session-profile-change";

export function readSessionProfileSnapshot(key: string) {
  if (typeof window === "undefined") {
    return null;
  }

  return window.sessionStorage.getItem(key);
}

export function writeSessionProfile(key: string, value: unknown) {
  if (typeof window === "undefined") {
    throw new Error("Profiles can only be saved in a browser session.");
  }

  window.sessionStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(profileChangedEvent));
}

export function subscribeToSessionProfiles(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const onStorageChange = (event: StorageEvent) => {
    if (event.storageArea === window.sessionStorage) {
      callback();
    }
  };
  window.addEventListener("storage", onStorageChange);
  window.addEventListener(profileChangedEvent, callback);

  return () => {
    window.removeEventListener("storage", onStorageChange);
    window.removeEventListener(profileChangedEvent, callback);
  };
}
