import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Download, QrCode } from "lucide-react";

export function QRGenerator({ value, size = 180, className = "", qrLink = "" }) {
  const [imgSrc, setImgSrc] = useState("");
  const [useFallback, setUseFallback] = useState(false);
  const canvasRef = useRef(null);

  // Generate QR Server API URL
  useEffect(() => {
    if (value) {
      // Encode standard URL
      const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&color=0f172a&bgcolor=ffffff`;
      setImgSrc(apiUrl);
      setUseFallback(false);
    }
  }, [value, size]);

  // Canvas Fallback Generator (draws a realistic mock QR code)
  useEffect(() => {
    if (useFallback && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const s = size;
      canvas.width = s;
      canvas.height = s;

      // Fill background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, s, s);

      ctx.fillStyle = "#0f172a"; // Slate-900 color for QR blocks

      // Function to draw Finder Pattern (the standard QR corners)
      const drawFinder = (x, y) => {
        const blockSize = s / 21; // QR is typically 21x21 modules (Version 1)
        
        // Outer 7x7 square
        ctx.fillRect(x, y, blockSize * 7, blockSize * 7);
        // Inner 5x5 white square
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x + blockSize, y + blockSize, blockSize * 5, blockSize * 5);
        // Center 3x3 square
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(x + blockSize * 2, y + blockSize * 2, blockSize * 3, blockSize * 3);
      };

      const blockSize = s / 21;

      // Draw three corner finders
      drawFinder(0, 0); // Top-left
      drawFinder(s - blockSize * 7, 0); // Top-right
      drawFinder(0, s - blockSize * 7); // Bottom-left

      // Draw dummy content based on hashing the value
      ctx.fillStyle = "#0f172a";
      let hash = 0;
      for (let i = 0; i < value.length; i++) {
        hash = value.charCodeAt(i) + ((hash << 5) - hash);
      }

      for (let row = 0; row < 21; row++) {
        for (let col = 0; col < 21; col++) {
          // Skip finder patterns
          if (row < 8 && col < 8) continue;
          if (row < 8 && col > 12) continue;
          if (row > 12 && col < 8) continue;

          // Pseudo-random grid filling based on hash
          const val = Math.abs(Math.sin(hash + row * 13 + col * 37));
          if (val > 0.45) {
            ctx.fillRect(col * blockSize, row * blockSize, blockSize + 0.5, blockSize + 0.5);
          }
        }
      }
    }
  }, [useFallback, value, size]);

  const handleDownload = () => {
    if (useFallback && canvasRef.current) {
      // Download from canvas fallback
      const link = document.createElement("a");
      link.download = `maintainiq-qr-${Date.now()}.png`;
      link.href = canvasRef.current.toDataURL("image/png");
      link.click();
    } else {
      // Fetch the API image and download it
      fetch(imgSrc)
        .then((resp) => resp.blob())
        .then((blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.download = `maintainiq-qr-${Date.now()}.png`;
          link.href = url;
          link.click();
          window.URL.revokeObjectURL(url);
        })
        .catch(() => {
          // If fetch fails (CORS or network), fall back to canvas download
          setUseFallback(true);
          setTimeout(() => {
            if (canvasRef.current) {
              const link = document.createElement("a");
              link.download = `maintainiq-qr-fallback-${Date.now()}.png`;
              link.href = canvasRef.current.toDataURL("image/png");
              link.click();
            }
          }, 100);
        });
    }
  };

  const qrImage = (
    <div className="relative flex items-center justify-center bg-white group/qr overflow-hidden rounded" style={{ width: size, height: size }}>
      {useFallback ? (
        <canvas ref={canvasRef} style={{ width: size, height: size }} />
      ) : (
        <img
          src={imgSrc}
          alt="QR Code"
          style={{ width: size, height: size }}
          onError={() => setUseFallback(true)}
          className="transition-opacity duration-200"
        />
      )}
      {qrLink && (
        <div className="absolute inset-0 bg-slate-950/70 opacity-0 hover:opacity-100 group-hover/qr:opacity-100 flex flex-col items-center justify-center gap-1.5 transition-all duration-300 text-white rounded cursor-pointer select-none">
          <QrCode className="w-6 h-6 text-teal-400 animate-pulse-soft" />
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-teal-400 px-2 py-0.5 rounded bg-slate-900 border border-teal-500/20 shadow-lg">
            Simulate Scan
          </span>
        </div>
      )}
    </div>
  );

  return (
    <div className={`flex flex-col items-center p-3 bg-white rounded-xl border border-slate-700/30 shadow-inner ${className}`}>
      {qrLink ? (
        <Link 
          to={qrLink} 
          className="block cursor-pointer hover:ring-2 hover:ring-teal-500 hover:ring-offset-2 rounded transition-all duration-200"
          title="Click to simulate QR scan and report issue"
        >
          {qrImage}
        </Link>
      ) : (
        qrImage
      )}
      
      <button
        onClick={handleDownload}
        className="mt-3 flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-semibold rounded-lg transition-colors border border-slate-200"
      >
        <Download className="w-3.5 h-3.5" />
        Download Label
      </button>
    </div>
  );
}
