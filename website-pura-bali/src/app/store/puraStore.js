import { create } from "zustand";

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000/api";

const usePuraStore = create((set, get) => ({
  semuaPura: [],
  puraTerpilih: null,
  isLoading: false,
  error: null,

  searchQuery: "",
  filterLokasi: "",
  filterKategori: "",
  currentPage: 1,
  itemsPerPage: 6,

  kabupatenList: [],
  kategoriList: [],

  // Fetch semua pura
  fetchPura: async () => {
    const state = get();
    if (state.semuaPura.length > 0) return;
    set({ isLoading: true, error: null });

    try {
      const res = await fetch(`${API}/pura`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) throw new Error(json.message || "Data invalid");

      const mapped = json.data.map(item => ({
        id: item.id,
        nama: item.nama_pura || "Nama tidak tersedia",
        slug: item.slug || item.id.toString(),
        gambar_card: item.gambar_card || 'default.jpg',
        gambar: item.gambar_card
          ? `${API.replace("/api", "")}/storage/${item.gambar_card}`
          : "https://via.placeholder.com/400x300",
        lokasi: item.kabupaten?.nama_kabupaten || "Unknown",
        kategori: item.kategori_pura?.nama_kategori || "Unknown",
        deskripsi: item.deskripsi_singkat || "",
        // Tambah data untuk related
        kabupaten: item.kabupaten,
        kategori_pura: item.kategori_pura,
      }));

      set({ semuaPura: mapped, isLoading: false });
    } catch (err) {
      set({ isLoading: false, error: err.message, semuaPura: [] });
    }
  },


  fetchKabupaten: async () => {
    try {
      const res = await fetch(`${API}/kabupaten`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      set({ kabupatenList: json.success ? json.data : [] });
    } catch {
      set({ kabupatenList: [] });
    }
  },

  fetchKategori: async () => {
    try {
      const res = await fetch(`${API}/kategori-pura`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      set({ kategoriList: json.success ? json.data : [] });
    } catch {
      set({ kategoriList: [] });
    }
  },

  setSearchQuery: (query) => set({ searchQuery: query, currentPage: 1 }),
  setFilterLokasi: (lokasi) => set({ filterLokasi: lokasi, currentPage: 1 }),
  setFilterKategori: (kategori) => set({ filterKategori: kategori, currentPage: 1 }),
  setCurrentPage: (page) => set({ currentPage: page }),

  getPuraTersaring: () => {
    const state = get();
    return state.semuaPura.filter(pura => {
      const matchesSearch = pura.nama.toLowerCase().includes(state.searchQuery.toLowerCase());
      const matchesLokasi = state.filterLokasi ? pura.lokasi === state.filterLokasi : true;
      const matchesKategori = state.filterKategori ? pura.kategori === state.filterKategori : true;
      return matchesSearch && matchesLokasi && matchesKategori;
    });
  },

  getTotalPages: () => {
    const state = get();
    return Math.ceil(state.getPuraTersaring().length / state.itemsPerPage);
  },

  getPuraUntukHalaman: () => {
    const state = get();
    const start = (state.currentPage - 1) * state.itemsPerPage;
    const end = start + state.itemsPerPage;
    return state.getPuraTersaring().slice(start, end);
  },
  
}));

export default usePuraStore;
