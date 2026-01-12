import React from 'react';
import { SendIcon } from './SvgIcon';
import styles from './ChatApp.module.css';

const FileUploadModal = ({
    showFileModal,
    filePreviews,
    isUploading,
    selectedFiles,
    onClose,
    onUpload,
    onRemoveFile,
    onAddMoreFiles
}) => {
    // Format file size helper
    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    // Handle add more files
    const handleAddMoreFiles = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx';
        input.onchange = (e) => {
            const newFiles = Array.from(e.target.files || []);
            if (newFiles.length > 0 && onAddMoreFiles) {
                onAddMoreFiles(newFiles);
            }
        };
        input.click();
    };

    if (!showFileModal) return null;

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                {/* Close button */}
                <button
                    onClick={onClose}
                    className={styles.modalCloseButton}
                >
                    ×
                </button>

                <h3 className={styles.modalTitle}>
                    File Preview ({filePreviews.length} {filePreviews.length === 1 ? 'file' : 'files'})
                </h3>

                {/* File Preview Content - Grid for multiple files */}
                <div style={{
                    maxHeight: '400px',
                    overflowY: 'auto',
                    display: 'grid',
                    gridTemplateColumns: filePreviews.length === 1 ? '1fr' : 'repeat(auto-fill, minmax(200px, 2fr))',
                    gap: '16px',
                    padding: '16px'
                }}>
                    {filePreviews.map((preview, index) => (
                        <div key={index}
                            className={styles.imagePreview}>
                            {/* Remove button */}
                            <button
                                onClick={() => onRemoveFile(index)}
                                className={styles.removeButton}

                            >
                                <span>
                                    ×
                                </span>
                            </button>

                            {preview.type === 'image' && (
                                <div >
                                    <img
                                        src={preview.url}
                                        alt={preview.name}
                                        className={styles.image}
                                    />
                                </div>
                            )}

                            {preview.type === 'video' && (
                                <video
                                    src={preview.url}
                                    controls
                                    style={{
                                        width: '100%',
                                        height: '200px',
                                        borderRadius: '8px'
                                    }}
                                />
                            )}

                            {(preview.type === 'pdf' || preview.type === 'other') && (
                                <div style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    textAlign: 'center',
                                    height: '200px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                }}>
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="48"
                                        height="48"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke={preview.type === 'pdf' ? '#ef4444' : '#6b7280'}
                                        strokeWidth="2"
                                    >
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                        <polyline points="14 2 14 8 20 8"></polyline>
                                    </svg>
                                    <p style={{
                                        marginTop: '8px',
                                        fontSize: '12px',
                                        fontWeight: '500',
                                        wordBreak: 'break-word'
                                    }}>
                                        {preview.name}
                                    </p>
                                    {preview.size && (
                                        <p style={{
                                            fontSize: '11px',
                                            color: '#6b7280',
                                            marginTop: '4px'
                                        }}>
                                            {formatFileSize(preview.size)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Add More Files Button - WhatsApp Style */}
                    <div
                        onClick={handleAddMoreFiles}
                        style={{
                            border: '2px dashed #d1d5db',
                            borderRadius: '8px',
                            height: '200px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            cursor: 'pointer',
                            backgroundColor: '#f9fafb',
                            transition: 'all 0.2s',
                            marginTop: '16px'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f3f4f6';
                            e.currentTarget.style.borderColor = '#9ca3af';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#f9fafb';
                            e.currentTarget.style.borderColor = '#d1d5db';
                        }}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="48"
                            height="48"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#9ca3af"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="16"></line>
                            <line x1="8" y1="12" x2="16" y2="12"></line>
                        </svg>
                        <p style={{
                            marginTop: '8px',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#6b7280'
                        }}>
                            Add More
                        </p>
                    </div>
                </div>
                {/* Action Buttons */}
                <div className={styles.modalActions}>
                    <button
                        onClick={onClose}
                        disabled={isUploading}
                        className={styles.modalCancelButton}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onUpload}
                        disabled={isUploading || selectedFiles.length === 0}
                        className={styles.modalUploadButton}
                    >
                        {isUploading ? (
                            <>
                                <div className={styles.spinner} />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <SendIcon />
                                Upload {selectedFiles.length} {selectedFiles.length === 1 ? 'File' : 'Files'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FileUploadModal;