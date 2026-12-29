import { useRef, useState } from 'react';
import { Upload, X, UserRound, Image as ImageIcon } from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 1.5 * 1024 * 1024; // 1.5 MB

export default function ImageUploadField({
  label = 'Upload Image',
  value,
  onChange,
  shape = 'circle',
  helperText = 'JPG, PNG, WebP, or GIF up to 1.5 MB.',
}) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setError('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please select a valid JPG, PNG, WebP, or GIF image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_BYTES) {
      setError('Image must be 1.5 MB or smaller.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.onerror = () => {
      setError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    setError('');
    onChange('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      <label className="label-field">{label}</label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
        {/* Live Preview */}
        {value ? (
          <div className="relative shrink-0">
            <img
              src={value}
              alt="Preview"
              className={`object-cover border-2 border-white shadow-sm bg-white ${
                shape === 'circle'
                  ? 'w-20 h-20 rounded-full'
                  : 'w-32 h-20 rounded-xl'
              }`}
            />
            <button
              type="button"
              onClick={handleClear}
              aria-label="Remove image"
              className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            className={`bg-white border border-dashed border-blue-200 text-blue-400 flex items-center justify-center shrink-0 ${
              shape === 'circle' ? 'w-20 h-20 rounded-full' : 'w-32 h-20 rounded-xl'
            }`}
          >
            {shape === 'circle' ? (
              <UserRound className="w-8 h-8" />
            ) : (
              <ImageIcon className="w-7 h-7" />
            )}
          </div>
        )}

        <div className="space-y-1.5 flex-1">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="btn-outline py-2 px-4 text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              {value ? 'Change Photo' : 'Choose Photo'}
            </button>
            {value && (
              <button
                type="button"
                onClick={handleClear}
                className="text-xs font-medium text-rose-600 hover:underline px-2 py-1"
              >
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500">{helperText}</p>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
