'use client';

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

export default function DetailPuraContent({ pura, semuaPura = [] }) {
  const [related, setRelated] = useState([]);
  const [filterType, setFilterType] = useState("kabupaten");
  const [galleryImages, setGalleryImages] = useState([]); // STATE BARU UNTUK GALERI
  const galleryRef = useRef(null);

//Fungsi untuk mendapatkan semua gambar galeri
const extractGalleryImages = () => {
  const images = [];
  
  console.log("🔍 Memproses data pura:", pura);
  console.log("📊 Galeri data:", pura?.galeri);
  
  // Tambahkan gambar utama (gambar_card)
  if (pura?.gambar_card) {
    const mainImageUrl = pura.gambar_card.startsWith('http')
      ? pura.gambar_card
      : `http://localhost:8000/storage/${pura.gambar_card}`;
    
    images.push({
      id: 'main',
      url: mainImageUrl,
      alt: `${pura.nama_pura} - Gambar Utama`,
      type: 'main'
    });
  }
  
  // Tambahkan gambar galeri
  if (pura?.galeri && Array.isArray(pura.galeri)) {
    console.log(`✅ Jumlah galeri dari API: ${pura.galeri.length}`);
    
    pura.galeri.forEach((item, index) => {
      console.log(`🔍 Galeri item ${index}:`, item);
      
      // Jika item adalah object dengan properti 'foto'
      if (item && typeof item === 'object' && item.foto) {
        const galleryUrl = item.foto.startsWith('http')
          ? item.foto
          : `http://localhost:8000/storage/${item.foto}`;
        
        images.push({
          id: item.id || `gallery-${index}`,
          url: galleryUrl,
          alt: `${pura.nama_pura} - Galeri ${index + 1}`,
          type: 'gallery',
          original: item
        });
      }
    });
  }
  
  console.log("✅ Total images extracted:", images.length);
  return images;
};

  // PERBAIKAN: Extract gallery images on component mount
  useEffect(() => {
    if (pura) {
      const images = extractGalleryImages();
      setGalleryImages(images);
    }
  }, [pura]);

  useEffect(() => {
    if (semuaPura.length > 0 && pura) {
      let relatedPura = [];
      
      if (filterType === "kabupaten") {
        relatedPura = semuaPura
          .filter(p => 
            p.id !== pura.id && 
            p.kabupaten && 
            pura.kabupaten &&
            p.kabupaten.id === pura.kabupaten.id
          )
          .slice(0, 3);
      } else {
        relatedPura = semuaPura
          .filter(p => 
            p.id !== pura.id && 
            p.kategori_pura && 
            pura.kategori_pura &&
            p.kategori_pura.id === pura.kategori_pura.id
          )
          .slice(0, 3);
      }
      
      setRelated(relatedPura);
    }
  }, [pura, semuaPura, filterType]);

  const scrollGallery = (direction) => {
    if (galleryRef.current) {
      const scrollAmount = 300;
      galleryRef.current.scrollBy({
        left: direction === 'next' ? scrollAmount : -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const renderGoogleMaps = () => {
    if (!pura.lokasi_iframe) {
      return (
        <div className="w-full h-80 flex items-center justify-center bg-gray-100 rounded-xl">
          <p className="text-gray-500">Peta lokasi tidak tersedia</p>
        </div>
      );
    }

    if (pura.lokasi_iframe.includes('<iframe')) {
      let modifiedIframe = pura.lokasi_iframe
        .replace(/width="[^"]*"/g, 'width="100%"')
        .replace(/height="[^"]*"/g, 'height="100%"')
        .replace(/style="[^"]*"/g, 'style="border:0;"')
        .replace(/<iframe/g, '<iframe class="w-full h-full"');
      
      return (
        <div className="w-full h-80 bg-gray-100 rounded-xl overflow-hidden">
          <div 
            className="w-full h-full"
            dangerouslySetInnerHTML={{ __html: modifiedIframe }}
          />
        </div>
      );
    }

    let mapsUrl = pura.lokasi_iframe;
    
    if (!mapsUrl.startsWith('http')) {
      mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapsUrl)}`;
    }

    const iframeCode = `<iframe 
      src="${mapsUrl}" 
      width="100%" 
      height="100%" 
      style="border:0;" 
      allowfullscreen 
      loading="lazy" 
      referrerpolicy="no-referrer-when-downgrade"
      title="Lokasi ${pura.nama_pura}"
      class="w-full h-full"
    ></iframe>`;

    return (
      <div className="w-full h-80 bg-gray-100 rounded-xl overflow-hidden">
        <div 
          className="w-full h-full"
          dangerouslySetInnerHTML={{ __html: iframeCode }}
        />
      </div>
    );
  };

  if (!pura) return null;

  const namaKabupaten = pura.kabupaten?.nama_kabupaten || "Bali";
  const namaKategori = pura.kategori_pura?.nama_kategori || "Pura";

  return (
    <div className="max-w-4xl mx-auto pt-6 pb-16 px-4">
      {/* Gambar Utama */}
      <div className="w-full h-64 md:h-80 relative overflow-hidden rounded-xl shadow-lg mb-6">
        <img
          src={pura.gambar_card 
            ? `http://127.0.0.1:8000/storage/${pura.gambar_card}`
            : "https://via.placeholder.com/800x400?text=Pura"
          }
          alt={pura.nama_pura}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/800x400?text=Pura";
          }}
        />
      </div>

      {/* Judul & Info */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{pura.nama_pura}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-4 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
            {namaKategori}
          </span>
          <span className="text-gray-500 hidden sm:inline">|</span>
          <span className="text-gray-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            {namaKabupaten}, Bali
          </span>
        </div>
      </div>

      {/* Deskripsi */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Deskripsi</h2>
        <div className="bg-white rounded-lg p-5 border border-gray-100">
          <p className="text-gray-700 text-base leading-relaxed">{pura.deskripsi_singkat}</p>
        </div>
      </div>

      {/* Sejarah */}
      {pura.sejarah && (
        <div className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Sejarah</h2>
          <div className="bg-white rounded-lg p-5 border border-gray-100">
            <p className="text-gray-700 text-base leading-relaxed">{pura.sejarah}</p>
          </div>
        </div>
      )}

      {/* Lokasi dengan Google Maps */}
      <div className="mb-10">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-900">Lokasi</h2>
        </div>
        {renderGoogleMaps()}
      </div>

      {/*PERBAIKAN: Galeri dengan semua gambar */}
      {galleryImages.length > 0 ? (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Galeri ({galleryImages.length} foto)
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => scrollGallery('prev')}
                className="w-10 h-10 flex items-center justify-center bg-orange-500 hover:bg-orange-600 rounded-full text-white transition shadow-md hover:shadow-lg"
                aria-label="Gambar sebelumnya"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              <button 
                onClick={() => scrollGallery('next')}
                className="w-10 h-10 flex items-center justify-center bg-orange-500 hover:bg-orange-600 rounded-full text-white transition shadow-md hover:shadow-lg"
                aria-label="Gambar berikutnya"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
          
          {/* Container scroll horizontal */}
          <div 
            ref={galleryRef}
            className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            style={{ 
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              scrollBehavior: 'smooth'
            }}
          >
            {galleryImages.map((img) => (
              <div 
                key={img.id} 
                className="relative flex-shrink-0 w-72 h-56 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all hover:scale-[1.02] group"
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error(`❌ Error loading gallery image:`, img.url);
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/300x200?text=Gambar";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-white text-sm font-medium">{img.alt}</span>
                </div>
              </div>
            ))}
          </div>
          
          {/* Info jumlah gambar */}
          <div className="mt-2 text-center text-sm text-gray-500">
            {galleryImages.length} foto tersedia • Scroll horizontal untuk melihat semua
          </div>
        </div>
      ) : (
        <div className="mb-12 p-6 bg-gray-50 rounded-lg border border-gray-200 text-center">
          <div className="w-12 h-12 mx-auto bg-gray-200 rounded-full flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-gray-600 mb-1">Belum ada galeri foto</p>
          <p className="text-gray-400 text-sm">Foto galeri akan ditampilkan di sini</p>
        </div>
      )}

      {/* Pura Terkait dengan filter */}
      <div className="mt-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Pura Terkait</h2>
          
          {/* Toggle filter - WARNA ORANGE */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg border border-gray-200">
            <button
              onClick={() => setFilterType("kabupaten")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition whitespace-nowrap ${
                filterType === "kabupaten" 
                  ? "bg-orange-500 text-white shadow" 
                  : "text-gray-600 hover:text-orange-600 hover:bg-white"
              }`}
            >
              Sesama {namaKabupaten}
            </button>
            <button
              onClick={() => setFilterType("kategori")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition whitespace-nowrap ${
                filterType === "kategori" 
                  ? "bg-orange-500 text-white shadow" 
                  : "text-gray-600 hover:text-orange-600 hover:bg-white"
              }`}
            >
              Sesama {namaKategori}
            </button>
          </div>
        </div>
        
        {related.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {related.map((p) => (
              <Link key={p.id} href={`/daftar-pura/${p.slug}`}>
                <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 h-full border border-gray-200 hover:border-orange-300">
                  <div className="relative h-40 w-full">
                    <img
                      src={p.gambar_card 
                        ? `http://127.0.0.1:8000/storage/${p.gambar_card}`
                        : "https://via.placeholder.com/400x250?text=Pura"
                      }
                      alt={p.nama_pura}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/400x250?text=Pura";
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full">
                        {p.kategori_pura?.nama_kategori?.split(' ')[0] || "Pura"}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900 line-clamp-1 mb-1">{p.nama_pura}</h3>
                    <p className="text-gray-600 text-sm flex items-center gap-1 mb-3">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      {p.kabupaten?.nama_kabupaten || "Bali"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-3 py-1.5 bg-orange-50 text-orange-700 rounded-full font-medium">
                        {p.kategori_pura?.nama_kategori || "Pura"}
                      </span>
                      <span className="text-xs text-gray-400">Lihat →</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-xl p-8 text-center border border-gray-200">
            <div className="w-16 h-16 mx-auto bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.536 5.879a1 1 0 001.415 0 3 3 0 014.242 0 1 1 0 001.415-1.415 5 5 0 00-7.072 0 1 1 0 000 1.415z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-gray-600 mb-2">
              {filterType === "kabupaten" 
                ? `Belum ada pura lain di ${namaKabupaten}`
                : `Belum ada pura lain dengan kategori ${namaKategori}`
              }
            </p>
            <p className="text-gray-400 text-sm">
              Coba filter yang lain atau jelajahi semua pura
            </p>
          </div>
        )}
      </div>

      {/* Tombol Kembali - WARNA ORANGE */}
      <div className="mt-12 pt-8 border-t border-gray-200">
        <Link
          href="/daftar-pura"
          className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition font-semibold shadow-md hover:shadow-lg"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Kembali ke Daftar Pura
        </Link>
      </div>
      
      {/* CSS untuk hide scrollbar */}
      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}