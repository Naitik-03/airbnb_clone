import { useState } from 'react';
import { propertyService } from '../../services/property.service';
import toast from 'react-hot-toast';
import { FiUploadCloud, FiTrash2, FiStar, FiImage } from 'react-icons/fi';

const sampleImages = [
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
];

const StepPhotos = ({ formData, updateFormData }) => {
  const images = formData.images || [];
  const [isUploading, setIsUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploaded = await propertyService.uploadPhotos(files);
      const newItems = uploaded.map((item, idx) => ({
        image_url: item.url,
        is_cover: images.length === 0 && idx === 0 ? 1 : 0,
        display_order: images.length + idx,
      }));
      updateFormData({ images: [...images, ...newItems] });
      toast.success(`${uploaded.length} photo(s) uploaded successfully!`);
    } catch (err) {
      toast.error(err.message || 'Photo upload failed. You can also paste image URLs.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    const newItem = {
      image_url: urlInput.trim(),
      is_cover: images.length === 0 ? 1 : 0,
      display_order: images.length,
    };
    updateFormData({ images: [...images, newItem] });
    setUrlInput('');
    toast.success('Photo added!');
  };

  const handleAddSamplePhotos = () => {
    const sampleItems = sampleImages.map((url, idx) => ({
      image_url: url,
      is_cover: idx === 0 ? 1 : 0,
      display_order: idx,
    }));
    updateFormData({ images: sampleItems });
    toast.success('Added 5 sample high-definition photos!');
  };

  const setCover = (index) => {
    const updated = images.map((img, idx) => ({
      ...img,
      is_cover: idx === index ? 1 : 0,
    }));
    updateFormData({ images: updated });
    toast.success('Cover photo set!');
  };

  const removePhoto = (index) => {
    const updated = images.filter((_, idx) => idx !== index);
    if (updated.length > 0 && !updated.some((img) => img.is_cover === 1)) {
      updated[0].is_cover = 1;
    }
    updateFormData({ images: updated });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Add some photos of your place
        </h2>
        <p className="text-sm text-airbnb-light">
          You'll need at least 1 photo to get started. You can add more or make changes later.
        </p>
      </div>

      {/* Upload Drop Zone */}
      <div className="border-2 border-dashed border-airbnb-border hover:border-airbnb-dark rounded-3xl p-8 text-center transition-colors bg-white">
        <div className="w-16 h-16 bg-airbnb-surface rounded-full flex items-center justify-center mx-auto mb-4 text-airbnb-dark">
          <FiUploadCloud size={30} />
        </div>
        <h3 className="text-base font-semibold text-airbnb-dark mb-1">
          Upload photos from your device
        </h3>
        <p className="text-xs text-airbnb-light mb-4">
          PNG, JPG, or WEBP up to 5MB each
        </p>

        <label className="inline-block py-2.5 px-6 bg-airbnb-dark hover:bg-black text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors shadow-xs">
          {isUploading ? 'Uploading...' : 'Browse files'}
          <input
            type="file"
            multiple
            accept="image/*"
            disabled={isUploading}
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>

        {/* Or Quick Actions */}
        <div className="mt-6 pt-4 border-t border-airbnb-border flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleAddSamplePhotos}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5"
          >
            <FiImage size={15} /> Use sample Airbnb photos
          </button>
        </div>
      </div>

      {/* Add via URL Form */}
      <form onSubmit={handleAddUrl} className="flex gap-2">
        <input
          type="url"
          placeholder="Or paste an image URL here..."
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="flex-1 px-4 py-2.5 border border-airbnb-border rounded-xl text-sm focus:outline-none focus:border-airbnb-dark"
        />
        <button
          type="submit"
          className="py-2.5 px-5 bg-airbnb-surface hover:bg-airbnb-hover border border-airbnb-border text-airbnb-dark font-semibold text-sm rounded-xl transition-colors"
        >
          Add URL
        </button>
      </form>

      {/* Uploaded Photos Grid */}
      {images.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-airbnb-dark">
            Your photos ({images.length})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((img, idx) => (
              <div
                key={idx}
                className={`relative group rounded-2xl overflow-hidden aspect-video border-2 bg-gray-100 ${
                  img.is_cover ? 'border-primary ring-2 ring-primary/20' : 'border-airbnb-border'
                }`}
              >
                <img
                  src={img.image_url}
                  alt={`Listing photo ${idx + 1}`}
                  className="w-full h-full object-cover"
                />

                {img.is_cover ? (
                  <span className="absolute top-2 left-2 bg-primary text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                    <FiStar size={11} /> Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCover(idx)}
                    className="absolute top-2 left-2 bg-white/90 hover:bg-white text-airbnb-dark text-xs font-semibold px-2 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
                  >
                    Make cover
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <FiTrash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StepPhotos;
