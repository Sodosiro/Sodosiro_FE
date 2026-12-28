type State = { isConnected: boolean; isInternetReachable: boolean | null };

export default {
  addEventListener(listener: (state: State) => void) {
    const notify = () =>
      listener({ isConnected: navigator.onLine, isInternetReachable: null });
    notify();
    window.addEventListener("online", notify);
    window.addEventListener("offline", notify);
    return () => {
      window.removeEventListener("online", notify);
      window.removeEventListener("offline", notify);
    };
  },
};
