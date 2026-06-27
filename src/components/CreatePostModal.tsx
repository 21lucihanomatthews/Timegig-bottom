import { useState, useRef, useEffect, ChangeEvent, FormEvent } from 'react';
import { X, Upload, CheckCircle2, ChevronLeft, ChevronRight, Camera, RefreshCw } from 'lucide-react';
import { Gig, Seeker, MarketItem } from '../types';

interface CreatePostModalProps {
  type: 'gigs' | 'seekers' | 'market';
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const PROVINCES = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
  'Western Cape',
  'Remote'
];

export function CreatePostModal({ type, onClose, onSubmit }: CreatePostModalProps) {
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [province, setProvince] = useState('');
  const [budget, setBudget] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = files.map(file => URL.createObjectURL(file as File));
    setImages(prev => [...prev, ...newImages]);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: { ideal: 'environment' } }, // Prefer back camera
        audio: false 
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please check permissions.");
    }
  };

  useEffect(() => {
    if (isCameraOpen && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImages(prev => [...prev, dataUrl]);
        stopCamera();
      }
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location || !province || !budget || images.length === 0) {
      alert('Please fill in all fields and upload at least one image.');
      return;
    }

    setIsSubmitting(true);

    // Simulate submission
    setTimeout(() => {
      const newItem = {
        id: Date.now(),
        images: images,
        image: images[0],
        location,
        province,
        description,
        time: 'Just now',
      };

      if (type === 'gigs') {
        onSubmit({
          ...newItem,
          title,
          company: 'Personal Gig',
          pay: budget.startsWith('R') ? budget : `R${budget}`,
          type: 'One-off',
        } as Gig);
      } else if (type === 'seekers') {
        onSubmit({
          ...newItem,
          name: title,
          role: description.slice(0, 30) + '...',
          rate: budget.startsWith('R') ? budget : `R${budget}/hr`,
          rating: 5.0,
          reviews: 0,
          init: title.charAt(0),
          bio: description,
        } as Seeker);
      } else {
        onSubmit({
          ...newItem,
          name: title,
          price: budget.startsWith('R') ? budget : `R${budget}`,
          category: 'Miscellaneous',
        } as MarketItem);
      }

      setIsSubmitting(false);
      setIsSuccess(true);
      
      // Auto close after success
      setTimeout(() => {
        onClose();
      }, 2500);
    }, 1500);
  };

  const labels = {
    gigs: { title: 'Gig Title', budget: 'Budget', desc: 'Describe the Gig' },
    seekers: { title: 'Your Name', budget: 'Hourly Rate', desc: 'Describe your Service' },
    market: { title: 'Item Name', budget: 'Price', desc: 'Describe the Item' }
  };

  if (isSuccess) {
    return (
      <div className="fixed inset-0 bg-white z-[120] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in fade-in duration-300">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Congratulations!</h2>
          <p className="text-slate-600 mb-6">Your {type.slice(0, -1)} is now live on the platform.</p>
          <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 animate-progress" style={{ width: '100%' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white z-[120] overflow-hidden flex flex-col">
      <div className="bg-white w-full h-full flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        <div className="border-b border-slate-100 bg-white z-10 shrink-0">
          <div className="max-w-3xl mx-auto w-full px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors -ml-2">
                <ChevronLeft size={24} className="text-slate-600" />
              </button>
              <h2 className="text-xl font-bold text-slate-800">Create New {type.charAt(0).toUpperCase() + type.slice(1, -1)}</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto w-full">
          <div className="max-w-3xl mx-auto w-full">
            {isCameraOpen ? (
              <div className="relative aspect-video sm:aspect-[2/1] bg-black rounded-2xl overflow-hidden m-6 flex items-center justify-center">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-6 px-6">
                  <button 
                    type="button"
                    onClick={stopCamera}
                    className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                  >
                    <X size={20} />
                  </button>
                  <button 
                    type="button"
                    onClick={captureImage}
                    className="w-16 h-16 bg-white rounded-full p-1 shadow-2xl active:scale-90 transition-transform"
                  >
                    <div className="w-full h-full border-4 border-slate-900 rounded-full"></div>
                  </button>
                  <button 
                    type="button"
                    className="w-10 h-10 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-white/30 transition-all"
                  >
                    <RefreshCw size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Image Upload Area */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Images</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group shadow-sm">
                        <img src={img} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/30 transition-all"
                    >
                      <Upload size={24} />
                      <span className="text-[10px] font-bold">Upload</span>
                    </button>
                    <button 
                      type="button"
                      onClick={startCamera}
                      className="aspect-square rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/30 transition-all"
                    >
                      <Camera size={24} />
                      <span className="text-[10px] font-bold">Capture</span>
                    </button>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    multiple 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <p className="text-[11px] text-slate-400 font-medium">Add up to 4 high-quality images to showcase your {type.slice(0, -1)}.</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">{labels[type].title}</label>
                    <input 
                      type="text" 
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="e.g. Wedding Photographer"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Province</label>
                  <select 
                    value={province}
                    onChange={e => setProvince(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer"
                  >
                    <option value="">Select Province</option>
                    {PROVINCES.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Location (City/Suburb)</label>
                  <input 
                    type="text" 
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="e.g. Cape Town"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">{labels[type].budget}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 font-bold">R</span>
                  <input 
                    type="text" 
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">{labels[type].desc}</label>
                <textarea 
                  rows={4}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Provide details about what you're offering or looking for..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-sm resize-none"
                ></textarea>
              </div>
            </div>
          </form>
          )}
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 z-10 shrink-0">
          <div className="max-w-3xl mx-auto w-full px-6 py-4">
            <button 
              onClick={handleSubmit}
              disabled={isSubmitting || isCameraOpen}
              className={`w-full py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-md ${
                isSubmitting || isCameraOpen ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit {type.slice(0, -1)}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
