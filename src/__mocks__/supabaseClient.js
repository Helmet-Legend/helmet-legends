const chain = {
  select: () => chain,
  order: () => chain,
  eq: () => chain,
  insert: async () => ({ data: null, error: null }),
  maybeSingle: async () => ({ data: null, error: null }),
  then: (resolve) => resolve({ data: [], error: null }),
};

export const supabase = {
  from: () => chain,
  rpc: async () => ({ data: null, error: null }),
  auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signInAnonymously: async () => ({ data: null, error: null }),
    signOut: async () => ({ error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
  },
};
