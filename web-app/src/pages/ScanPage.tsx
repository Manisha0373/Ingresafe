import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, FileText, Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useToast } from '../store/ToastContext';

type ScanTab = 'camera' | 'upload' | 'manual';

export const ScanPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as ScanTab) || 'upload';
  const [activeTab, setActiveTab] = useState<ScanTab>(
    ['camera', 'upload', 'manual'].includes(initialTab) ? initialTab : 'upload'
  );

  const [manualText, setManualText] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [ocrProgress, setOcrProgress] = useState<number | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const switchTab = (tab: ScanTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Start / stop webcam when Camera tab is active
  useEffect(() => {
    if (activeTab !== 'camera') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraReady(false);
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setCameraError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch {
        setCameraError(
          'Camera access was denied or is unavailable. You can upload an image or enter ingredients manually.'
        );
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [activeTab]);

  const runOcrOnSource = async (source: string | Blob) => {
    setOcrProgress(0);
    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(Math.round(m.progress * 100));
          }
        },
      });
      const {
        data: { text },
      } = await worker.recognize(source);
      await worker.terminate();

      const cleaned = text.replace(/\n+/g, ', ').replace(/\s{2,}/g, ' ').trim();
      if (!cleaned) {
        showToast('No text detected in the image. Try a clearer photo or manual entry.', 'error');
        return;
      }
      navigate('/review', { state: { ingredientsText: cleaned } });
    } catch {
      showToast('OCR failed to process this image.', 'error');
    } finally {
      setOcrProgress(null);
    }
  };

  const handleCaptureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        void runOcrOnSource(blob);
      }
    }, 'image/jpeg');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    void runOcrOnSource(file);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) {
      showToast('Please enter at least one ingredient.', 'error');
      return;
    }
    navigate('/review', { state: { ingredientsText: manualText.trim() } });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Scan &amp; Analyze Ingredients</h1>
        <p className="text-sm text-slate-500 mt-1">
          Capture a product label, upload an image, or enter ingredients manually.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-2xl bg-white border border-amber-100 p-1.5 gap-1 shadow-xs">
        {[
          { id: 'upload' as const, label: 'Upload Image', icon: ImageIcon },
          { id: 'camera' as const, label: 'Camera OCR', icon: Camera },
          { id: 'manual' as const, label: 'Manual Entry', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EC407A] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {ocrProgress !== null && (
        <Card className="border-pink-200 bg-pink-50/60">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-[#EC407A]" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">
                Reading ingredients from image... {ocrProgress}%
              </p>
              <div className="mt-2 h-2 w-full rounded-full bg-pink-100 overflow-hidden">
                <div
                  className="h-full bg-[#EC407A] transition-all duration-200"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'upload' && (
        <Card className="p-8 text-center">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-amber-200 rounded-2xl p-8 hover:border-[#EC407A] hover:bg-[#FFFDF7] transition-colors cursor-pointer">
            <div className="h-14 w-14 rounded-2xl bg-[#FFF8E1] text-[#EC407A] flex items-center justify-center mb-4">
              <Upload className="h-7 w-7" />
            </div>
            <p className="text-base font-bold text-slate-900">Select a product label image</p>
            <p className="text-xs text-slate-500 mt-1">
              PNG, JPG, or WEBP — text will be extracted automatically via OCR
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {previewUrl && (
            <div className="mt-6">
              <img
                src={previewUrl}
                alt="Uploaded label preview"
                className="max-h-64 mx-auto rounded-xl border border-slate-200 object-contain"
              />
            </div>
          )}
        </Card>
      )}

      {activeTab === 'camera' && (
        <Card className="space-y-4">
          {cameraError ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              {cameraError}
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video max-h-[420px] flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex justify-end">
            <Button
              onClick={handleCaptureFrame}
              disabled={!cameraReady || ocrProgress !== null}
              leftIcon={<Camera className="h-4 w-4" />}
            >
              Capture &amp; Extract Text
            </Button>
          </div>
        </Card>
      )}

      {activeTab === 'manual' && (
        <Card>
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="manual-ingredients"
                className="block text-sm font-semibold text-slate-800 mb-2"
              >
                Ingredients List (comma-separated)
              </label>
              <textarea
                id="manual-ingredients"
                rows={5}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="e.g. Water, Sugar, Maltodextrin, Palm Oil, Citric Acid, Salt"
                className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F48FB1]/50 focus:border-[#EC407A]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() =>
                  setManualText('Water, Sugar, Maltodextrin, Palm Oil, Citric Acid, Salt')
                }
                className="text-xs font-semibold text-[#EC407A] hover:underline cursor-pointer"
              >
                Fill sample ingredients
              </button>
              <Button type="submit">Review Ingredients</Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};
