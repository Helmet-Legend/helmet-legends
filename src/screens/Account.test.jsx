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
const mockSelectHelmets = jest.fn();
const mockSelectProfile = jest.fn();

jest.mock("../supabaseClient", () => ({
  supabase: {
    rpc: (...args) => mockRpc(...args),
    auth: {
      signOut: (...args) => mockSignOut(...args),
      updateUser: jest.fn(),
      signInWithPassword: jest.fn(),
    },
    from: (table) => {
      if (table === "helmets") {
        return {
          select: () => ({ order: () => mockSelectHelmets() }),
        };
      }
      if (table === "profiles") {
        return {
          select: () => ({ eq: () => ({ maybeSingle: () => mockSelectProfile() }) }),
        };
      }
      return { upsert: async () => ({ error: null }) };
    },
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
  mockSelectHelmets.mockReset().mockResolvedValue({ data: [{ id: "h1", model: "M35" }], error: null });
  mockSelectProfile.mockReset().mockResolvedValue({ data: { id: "u1", username: "test" }, error: null });
  global.URL.createObjectURL = jest.fn(() => "blob:mock");
  global.URL.revokeObjectURL = jest.fn();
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

test("exports the user's own helmets and profile as a downloaded JSON file", async () => {
  renderAccount();
  fireEvent.click(screen.getByText(/Exporter mes données/i));
  await waitFor(() => expect(mockSelectHelmets).toHaveBeenCalled());
  await waitFor(() => expect(global.URL.createObjectURL).toHaveBeenCalled());
});

test("shows an error message if the export fails", async () => {
  mockSelectHelmets.mockResolvedValue({ data: null, error: { message: "boom" } });
  renderAccount();
  fireEvent.click(screen.getByText(/Exporter mes données/i));
  expect(await screen.findByText(/boom/)).toBeInTheDocument();
});
