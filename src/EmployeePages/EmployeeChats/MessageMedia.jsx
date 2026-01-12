import React, { useState } from 'react';
import styles from './ChatApp.module.css';

const MessageMedia = ({ imageUrl, sent }) => {
    const [lightboxImage, setLightboxImage] = useState(null);

    if (!imageUrl || imageUrl.length === 0) return null;

    // Helper to get file info
    const getFileInfo = (url) => {
        const fileName = url.split('/').pop().split('?')[0];
        const extension = fileName.split('.').pop().toLowerCase();

        const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
        const videoExts = ['mp4', 'webm', 'ogg', 'mov', 'avi'];
        const pdfExts = ['pdf'];

        return {
            fileName,
            extension,
            isImage: imageExts.includes(extension),
            isVideo: videoExts.includes(extension),
            isPdf: pdfExts.includes(extension),
            url
        };
    };

    // Format file size (if available from backend)
    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const files = imageUrl.map(getFileInfo);
    const images = files.filter(f => f.isImage);
    const videos = files.filter(f => f.isVideo);
    const documents = files.filter(f => f.isPdf || (!f.isImage && !f.isVideo));

    return (
        <>
            <div className={styles.mediaContainer}>
                {/* Render Images */}
                {images.length > 0 && (
                    images.length === 1 ? (
                        // Single image
                        <img
                            src={images[0].url}
                            alt="Shared"
                            className={styles.messageImage}
                            onClick={() => setLightboxImage(images[0].url)}
                            loading="lazy"
                        />
                    ) : (
                        // Multiple images in grid
                        <div
                            className={styles.imagesGrid}
                            data-count={images.length}
                        >
                            {images.map((img, idx) => (
                                <img
                                    key={idx}
                                    src={img.url}
                                    alt={`Shared ${idx + 1}`}
                                    className={styles.gridImage}
                                    onClick={() => setLightboxImage(img.url)}
                                    loading="lazy"
                                />
                            ))}
                        </div>
                    )
                )}

                {/* Render Videos */}
                {videos.map((video, idx) => (
                    <video
                        key={idx}
                        src={video.url}
                        controls
                        className={styles.messageVideo}
                        preload="metadata"
                    />
                ))}

                {/* Render Documents/PDFs */}
                {documents.map((doc, idx) => (
                    <a
                        key={idx}
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${styles.documentPreview} ${doc.isPdf ? styles.pdfPreview : ''}`}
                    >
                        <div className={styles.documentIcon}>
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="40"
                                height="40"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke={doc.isPdf ? "#ef4444" : "#6b7280"}
                                strokeWidth="2"
                            >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                                {doc.isPdf && (
                                    <>
                                        <line x1="9" y1="15" x2="15" y2="15"></line>
                                        <line x1="9" y1="18" x2="15" y2="18"></line>
                                    </>
                                )}
                            </svg>
                        </div>
                        <div className={styles.documentInfo}>
                            <div className={styles.documentName}>
                                {doc.fileName.length > 25
                                    ? doc.fileName.substring(0, 25) + '...'
                                    : doc.fileName
                                }
                            </div>
                            <div className={styles.documentSize}>
                                {doc.isPdf ? 'PDF Document' : 'File'} • Click to open
                            </div>
                        </div>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                    </a>
                ))}
            </div>

            {/* Image Lightbox */}
            {lightboxImage && (
                <div
                    className={styles.imageLightbox}
                    onClick={() => setLightboxImage(null)}
                >
                    <button
                        className={styles.lightboxClose}
                        onClick={() => setLightboxImage(null)}
                    >
                        <span>×</span>
                    </button>
                    <img
                        src={lightboxImage}
                        alt="Full size"
                        className={styles.lightboxImage}
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    );
};

export default MessageMedia;