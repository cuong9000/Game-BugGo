// A game must not mistake a session still loading for an anonymous player.
export async function withRestoredAccount(accountReady, signal, mount) {
  await accountReady;
  if (signal.aborted) return () => {};
  return mount();
}
