import { useRef } from "react";
import { MdFileDownload, MdFileUpload } from "react-icons/md";
import { useWatchlist } from "@/context/watchlistContext";

const ExportImport = () => {
  const { exportWatchlist, importWatchlist } = useWatchlist();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    exportWatchlist();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await importWatchlist(file);
        // Reset input so same file can be selected again
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } catch (error) {
        console.error('Import failed:', error);
        alert('Failed to import watchlist. Please check the file format.');
      }
    }
  };

  return (
    <div className="flex gap-3">
      <button
        onClick={handleExport}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
      >
        <MdFileDownload className="text-lg" />
        Export
      </button>

      <button
        onClick={handleImportClick}
        className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
      >
        <MdFileUpload className="text-lg" />
        Import
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default ExportImport;
