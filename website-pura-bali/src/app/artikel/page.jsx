"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, Tag, ChevronRight, Search, Filter } from "lucide-react";

export default function ArtikelPage() {
  const [allArtikels, setAllArtikels] = useState([]);
  const [categories, setCategories] = useState(["Semua"]);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const itemsPerPage = 6;
  const API_URL = "http://localhost:8000/api";

  // FUNGSI UNTUK MENDAPATKAN URL GAMBAR YANG VALID
  const getValidImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    // Jika sudah full URL
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Jika path relatif, tambahkan base URL Laravel
    if (imagePath.startsWith('/')) {
      return `http://localhost:8000${imagePath}`;
    }
    
    // Jika path storage, tambahkan storage URL
    if (imagePath.startsWith('storage/')) {
      return `http://localhost:8000/${imagePath}`;
    }
    
    // Jika ada gambar tapi format tidak dikenali
    return null;
  };

  // FUNGSI FORMAT TANGGAL YANG AMAN - SESUAI DENGAN ADMIN
  const formatDate = (item) => {
    try {
      // Priority 1: tanggal_publikasi dari admin panel
      if (item.tanggal_publikasi) {
        const date = new Date(item.tanggal_publikasi);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }
      
      // Priority 2: created_at
      if (item.created_at) {
        const date = new Date(item.created_at);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }
      
      // Priority 3: date field
      if (item.date) {
        const date = new Date(item.date);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }
      
      return "Tanpa tanggal";
    } catch (error) {
      console.warn("Gagal format tanggal untuk item:", item, error);
      return "Tanpa tanggal";
    }
  };

  // FUNGSI UNTUK MENDAPATKAN JUDUL ARTIKEL
  const getArtikelTitle = (item) => {
    return item.judul || item.title || "Judul Artikel";
  };

  // FUNGSI UNTUK MENDAPATKAN KATEGORI
  const getArtikelCategory = (item) => {
    // Dari admin: item.kategori?.nama_kategori
    // Dari API lama: item.category
    if (item.kategori && item.kategori.nama_kategori) {
      return item.kategori.nama_kategori;
    }
    return item.category || "Umum";
  };

  // FUNGSI UNTUK MENDAPATKAN EXCERPT
  const getArtikelExcerpt = (item) => {
    return item.excerpt || item.deskripsi_pendek || "Tidak ada ringkasan...";
  };

  // FUNGSI UNTUK MENDAPATKAN GAMBAR
  const getArtikelImage = (item) => {
    return item.gambar || item.image || null;
  };

  // FUNGSI UNTUK MENDAPATKAN SLUG
  const getArtikelSlug = (item) => {
    return item.slug || `artikel-${item.id}`;
  };

  // Fetch SEMUA data SEKALIGUS
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const artikelRes = await fetch(`${API_URL}/artikel/all`);
        const artikelJson = await artikelRes.json();
        
        console.log("Response FULL dari API:", artikelJson); 
        
        if (artikelJson.success) {
          const data = Array.isArray(artikelJson.data) ? artikelJson.data : [];
          console.log(`✅ Total artikel dari API: ${data.length}`);
          
          // Debug: Tampilkan detail 3 artikel pertama
          if (data.length > 0) {
            console.log("🔍 DETAIL 3 ARTIKEL PERTAMA:");
            data.slice(0, 3).forEach((item, index) => {
              console.log(`Artikel ${index + 1} (ID: ${item.id}):`, {
                judul: item.judul,
                title: item.title,
                tanggal_publikasi: item.tanggal_publikasi,
                created_at: item.created_at,
                date: item.date,
                kategori: item.kategori,
                category: item.category,
                slug: item.slug,
                gambar: item.gambar,
                image: item.image
              });
            });
          }
          
          setAllArtikels(data);
        } else {
          throw new Error(artikelJson.message || "Gagal mengambil artikel");
        }
        
        const kategoriRes = await fetch(`${API_URL}/kategori-artikel`);
        const kategoriJson = await kategoriRes.json();
        
        if (kategoriJson.success) {
          const names = kategoriJson.data.map((k) => k.nama_kategori);
          setCategories(["Semua", ...names]);
        }
      } catch (err) {
        console.error("Error:", err);
        setError("Gagal memuat data artikel");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtering client-side - SESUAI DENGAN ADMIN
  const filtered = allArtikels.filter((item) => {
    const itemCategory = getArtikelCategory(item);
    const itemTitle = getArtikelTitle(item).toLowerCase();
    const itemExcerpt = getArtikelExcerpt(item).toLowerCase();
    
    const matchesCategory = selectedCategory === "Semua" || itemCategory === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      itemTitle.includes(searchQuery.toLowerCase()) ||
      itemExcerpt.includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  // Pagination client-side
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header dengan gradasi */}
      <div className="bg-gradient-to-b from-red-50 to-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Artikel & Berita
            </h1>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Temukan informasi terbaru seputar kegiatan, upacara, dan tradisi Pura di Bali
            </p>
          </div>

          {/* Search Bar */}
          <div className="mb-8 max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari artikel berdasarkan judul atau isi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-300 focus:border-red-400 focus:ring-2 focus:ring-red-100 transition-all"
              />
            </div>
          </div>

          {/* Filter Kategori */}
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <Filter className="w-4 h-4" />
              Filter berdasarkan kategori:
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                onClick={() => setSelectedCategory("Semua")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedCategory === "Semua"
                    ? "bg-red-600 text-white shadow-sm"
                    : "bg-white text-gray-700 hover:bg-gray-50 border"
                }`}
              >
                Semua Artikel
              </button>
              {categories.slice(1).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                    selectedCategory === cat
                      ? "bg-red-600 text-white shadow-sm"
                      : "bg-white text-gray-700 hover:bg-gray-50 border"
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Loading */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 animate-pulse">
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Gagal memuat artikel</h3>
            <p className="text-gray-600">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-2xl">
            <div className="text-gray-400 text-6xl mb-4">📄</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Tidak ada artikel yang ditemukan
            </h3>
            <p className="text-gray-500 max-w-md mx-auto">
              {searchQuery 
                ? `Tidak ada artikel dengan kata kunci "${searchQuery}"`
                : `Tidak ada artikel dalam kategori "${selectedCategory}"`}
            </p>
          </div>
        ) : (
          <>
            {/* Results Info */}
            <div className="mb-8">
              <p className="text-gray-600">
                Menampilkan <span className="font-semibold text-red-600">{paginated.length}</span> dari{" "}
                <span className="font-semibold">{filtered.length}</span> artikel
                {selectedCategory !== "Semua" && ` dalam kategori "${selectedCategory}"`}
              </p>
              <p className="text-sm text-gray-500">
                Total artikel tersedia: <span className="font-medium">{allArtikels.length}</span>
              </p>
            </div>

            {/* Artikel List - VERTICAL */}
            <div className="space-y-6 mb-12">
              {paginated.map((item) => {
                const imageSrc = getValidImageUrl(getArtikelImage(item));
                const title = getArtikelTitle(item);
                const category = getArtikelCategory(item);
                const excerpt = getArtikelExcerpt(item);
                const date = formatDate(item); // Panggil dengan item, bukan string
                const slug = getArtikelSlug(item);
                
                console.log(`📰 Render artikel ${item.id}:`, {
                  judul: title,
                  kategori: category,
                  tanggal_publikasi: item.tanggal_publikasi,
                  created_at: item.created_at,
                  formattedDate: date
                });

                return (
                  <Link 
                    key={item.id} 
                    href={`/artikel/${slug}`}
                    className="group block"
                  >
                    <div className="bg-white border border-gray-200 rounded-xl hover:border-red-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
                      <div className="flex flex-col md:flex-row">
                        {/* Image - Rectangle */}
                        <div className="md:w-64 h-48 md:h-auto relative">
                          {/* Gunakan img tag untuk menghandle external images dari localhost */}
                          <div className="relative w-full h-full">
                            {imageSrc ? (
                              <img
                                src={imageSrc}
                                alt={title}
                                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => {
                                  console.log(`Gambar gagal load: ${imageSrc}`);
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'block';
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
                                <div className="text-center p-4">
                                  <div className="text-4xl mb-2">📄</div>
                                  <p className="text-sm text-gray-600 font-medium">Artikel</p>
                                </div>
                              </div>
                            )}
                          </div>
                          
                          {/* Category Overlay */}
                          <div className="absolute top-4 left-4">
                            <span className="px-3 py-1 bg-white/95 backdrop-blur-sm rounded-md text-xs font-semibold text-red-600 shadow-sm">
                              {category}
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6">
                          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4" />
                              {date}
                            </span>
                          </div>

                          <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors line-clamp-2">
                            {title}
                          </h3>

                          <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                            {excerpt}
                          </p>

                          <div className="flex items-center justify-between">
                            <span className="text-red-600 font-medium text-sm group-hover:underline inline-flex items-center gap-1">
                              Baca selengkapnya
                              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <span className="text-xs text-gray-400">
                              {Math.ceil((excerpt?.length || 0) / 200)} min read
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination - Improved */}
            {totalPages > 1 && (
              <div className="mt-12 pt-8 border-t">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-gray-600">
                    Halaman <span className="font-semibold">{page}</span> dari{" "}
                    <span className="font-semibold">{totalPages}</span>
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" />
                      Sebelumnya
                    </button>

                    <div className="flex items-center gap-1">
                      {[...Array(Math.min(5, totalPages))].map((_, i) => {
                        const pageNum = i + 1;
                        const isCurrent = page === pageNum;
                        const isNearCurrent = Math.abs(page - pageNum) <= 2;
                        
                        if (isCurrent || isNearCurrent || pageNum === 1 || pageNum === totalPages) {
                          return (
                            <button
                              key={i}
                              onClick={() => setPage(pageNum)}
                              className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                                isCurrent
                                  ? "bg-red-600 text-white shadow-sm"
                                  : "text-gray-700 hover:bg-red-50 hover:text-red-600"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        }
                        
                        if ((pageNum === 2 && page > 3) || (pageNum === totalPages - 1 && page < totalPages - 2)) {
                          return <span key={i} className="px-1 text-gray-400">...</span>;
                        }
                        
                        return null;
                      })}
                    </div>

                    <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      Selanjutnya
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Pura Dewata</p>
            <p className="text-sm text-gray-500">
              © 2025. Semua artikel dilindungi hak cipta.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}