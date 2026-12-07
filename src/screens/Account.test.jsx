import React from "react";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import Account from "./Account";

jest.mock("../utils/push", () => ({
  isPushSupported: () => false,
  subscribeToPush: jest.fn(),
  unsubscribeFromPush: jest.fn(),
  getCurrentPushSubscription: jest.fn(async () => null),
}));

const mockRpc = jest.fn();
const mockSignOut = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    rpc: (...args) => mockRpc(...args),
    auth: {
      signOut: (...args) => mockSignOut(...args),
      updateUser: jest.fn(),
      signInWithPassword: jest.fn(),
    },
    from: () => ({ upsert: async () => ({ error: null }) }),
  },
}));

function renderAccount(props = {}) {
  return render(
    <Account
      setScreen={() => {}}
      lang="fr"
      user={{ id: "u1", is_anonymous: true }}
      profile={null}
      onChanged={async () => {}}
      {...props}
    />
  );
}

beforeEach(() => {
  mockRpc.mockReset().mockResolvedValue({ data: null, error: null });
  mockSignOut.mockReset().mockResolvedValue({ error: null });
});

afterEach(() => {
  cleanup();
});

test("shows a delete-account button even for an anonymous (non-upgraded) user", () => {
  renderAccount();
  expect(screen.getByText(/Supprimer mon compte/i)).toBeInTheDocument();
});

test("does not call the delete RPC when the confirmation is cancelled", () => {
  window.confirm = jest.fn(() => false);
  renderAccount();
  fireEvent.click(screen.getByText(/Supprimer mon compte/i));
  expect(mockRpc).not.toHaveBeenCalled();
});

test("calls delete_own_account and signs out when the confirmation is accepted", async () => {
  window.confirm = jest.fn(() => true);
  renderAccount();
  fireEvent.click(screen.getByText(/Supprimer mon compte/i));
  await waitFor(() => expect(mockRpc).toHaveBeenCalledWith("delete_own_account"));
  await waitFor(() => expect(mockSignOut).toHaveBeenCalled());
});
