import { create } from 'zustand';

interface Server {
  id: string;
  name: string;
  iconUrl: string | null;
  boostTier: number;
  boostCount: number;
  isPublic: boolean;
  ownerId: string;
}

interface ServerState {
  servers: Server[];
  serversMap: Record<string, Server>;
  setServers: (servers: Server[]) => void;
  addServer: (server: Server) => void;
  updateServer: (id: string, updates: Partial<Server>) => void;
  removeServer: (id: string) => void;
}

export const useServerStore = create<ServerState>((set) => ({
  servers: [],
  serversMap: {},

  setServers: (servers) =>
    set({
      servers,
      serversMap: Object.fromEntries(servers.map((s) => [s.id, s])),
    }),

  addServer: (server) =>
    set((s) => ({
      servers: [...s.servers, server],
      serversMap: { ...s.serversMap, [server.id]: server },
    })),

  updateServer: (id, updates) =>
    set((s) => ({
      servers: s.servers.map((srv) => (srv.id === id ? { ...srv, ...updates } : srv)),
      serversMap: { ...s.serversMap, [id]: { ...s.serversMap[id], ...updates } },
    })),

  removeServer: (id) =>
    set((s) => {
      const map = { ...s.serversMap };
      delete map[id];
      return { servers: s.servers.filter((srv) => srv.id !== id), serversMap: map };
    }),
}));
