'use client';

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DetailPuraContent from "../../components/pura/DetailPuraContent";

export default function DetailPuraPage() {
  const params = useParams();
  const identifier = params?.id; // Tetap .id karena folder [id]
  

  const [pura, setPura] = useState(null);
  const [semuaPura, setSemuaPura] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!identifier) {
      console.log("❌ [ERROR] No identifier found!");
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        console.log(` [API CALL] Fetching: http://127.0.0.1:8000/api/pura/${identifier}`);
        
        // Fetch detail pura - API sudah handle ID dan slug
        const detailRes = await fetch(`http://127.0.0.1:8000/api/pura/${identifier}`);
        
        console.log(` [API RESPONSE] Status: ${detailRes.status}`);
        
        if (!detailRes.ok) {
          throw new Error(`API returned ${detailRes.status}`);
        }
        
        const detailJson = await detailRes.json();
        console.log(" [API DATA] Response:", detailJson);
        
        if (detailJson.success) {
          console.log("[SUCCESS] Pura data loaded:", detailJson.data.nama_pura);
          setPura(detailJson.data);
        } else {
          console.log(" [ERROR] API returned false:", detailJson.message);
          setError(detailJson.message || "Data tidak ditemukan");
        }

        // Fetch semua pura untuk related items
        console.log("[API CALL] Fetching all pura...");
        const allRes = await fetch(`http://127.0.0.1:8000/api/pura`);
        
        if (allRes.ok) {
          const allJson = await allRes.json();
          if (allJson.success) {
            console.log(` [SUCCESS] Loaded ${allJson.data.length} pura for related items`);
            setSemuaPura(allJson.data);
          }
        }
      } catch (err) {
        console.error("[FETCH ERROR]", err);
        setError(err.message || "Terjadi kesalahan saat mengambil data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [identifier]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto pt-8 pb-16 px-4">
        <div className="animate-pulse">
          {/* Skeleton untuk judul */}
          <div className="h-10 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-5 bg-gray-200 rounded w-1/4 mb-8"></div>
          
          {/* Skeleton untuk gambar utama */}
          <div className="h-64 md:h-80 bg-gray-200 rounded-xl mb-8"></div>
          
          {/* Skeleton untuk deskripsi */}
          <div className="space-y-3 mb-8">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
          </div>
          
          {/* Skeleton untuk peta */}
          <div className="h-64 bg-gray-200 rounded-xl mb-8"></div>
          
          {/* Skeleton untuk related */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-gray-200 rounded-xl h-64"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="max-w-4xl mx-auto pt-10 pb-20 px-6 text-center">
        <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-red-600 mb-2">Error</h2>
        <p className="text-gray-700 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
        >
          Coba Lagi
        </button>
      </div>
    );
  }
  
  if (!pura) {
    return (
      <div className="max-w-4xl mx-auto pt-10 pb-20 px-6 text-center">
        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">Pura Tidak Ditemukan</h2>
        <p className="text-gray-600 mb-4">
          Pura dengan identifier <span className="font-mono bg-gray-100 px-2 py-1 rounded">{identifier}</span> tidak ditemukan.
        </p>
        <a
          href="/daftar-pura"
          className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition inline-block"
        >
          Kembali ke Daftar Pura
        </a>
      </div>
    );
  }

  console.log("✅ [RENDER] Rendering DetailPuraContent with data");
  return <DetailPuraContent pura={pura} semuaPura={semuaPura} />;
}