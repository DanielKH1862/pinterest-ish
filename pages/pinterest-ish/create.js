import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState, useRef } from "react";
import styles from "./pinterest-ish.module.css";
import config from "../../lib/config";

export default function CreatePost() {
    const router = useRouter();
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        tags: "",
    });
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Compress image before upload
    const compressImage = (file, maxWidth = 1920, maxHeight = 1920, quality = 0.8) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    // Calculate new dimensions
                    let { width, height } = img;

                    if (width > maxWidth || height > maxHeight) {
                        const ratio = Math.min(maxWidth / width, maxHeight / height);
                        width = Math.round(width * ratio);
                        height = Math.round(height * ratio);
                    }

                    // Create canvas and draw resized image
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, width, height);
                    ctx.drawImage(img, 0, 0, width, height);

                    // Convert to blob
                    canvas.toBlob(
                        (blob) => {
                            if (blob) {
                                // Create a new File from the blob
                                const compressedFile = new File(
                                    [blob],
                                    file.name.replace(/\.[^.]+$/, '.jpg'),
                                    { type: 'image/jpeg', lastModified: Date.now() }
                                );
                                console.log(`Compressed: ${(file.size / 1024).toFixed(1)}KB -> ${(compressedFile.size / 1024).toFixed(1)}KB`);
                                resolve(compressedFile);
                            } else {
                                reject(new Error('Failed to compress image'));
                            }
                        },
                        'image/jpeg',
                        quality
                    );
                };
                img.onerror = () => reject(new Error('Failed to load image'));
                img.src = event.target.result;
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    };

    // Handle image selection
    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith("image/")) {
                setError("Please select an image file");
                return;
            }

            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError("Image must be less than 10MB");
                return;
            }

            setImage(file);
            setError(null);

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Remove selected image
    const removeImage = () => {
        setImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.title.trim()) {
            setError("Please enter a title");
            return;
        }

        if (!image) {
            setError("Please select an image");
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // Create FormData for multipart upload
            const submitData = new FormData();
            submitData.append("title", formData.title.trim());
            submitData.append("description", formData.description.trim());
            submitData.append("tags", formData.tags.trim());

            // Compress image before upload
            const compressedImage = await compressImage(image);
            submitData.append("image", compressedImage);

            const response = await fetch(`${config.API_BASE_URL}/posts`, {
                method: "POST",
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: submitData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to create post");
            }

            const newPost = await response.json();
            setSuccess(true);

            // Reset form
            setFormData({ title: "", description: "", tags: "" });
            removeImage();

            // Redirect to the new post after a short delay
            setTimeout(() => {
                router.push(`/pinterest-ish/post/${newPost.id}`);
            }, 1500);
        } catch (err) {
            setError(err.message);
            console.error("Error creating post:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <Head>
                <title>Create Post | Pinterest-ish</title>
                <meta
                    name="description"
                    content="Create a new post on Pinterest-ish"
                />
            </Head>

            {/* Header */}
            <header className={styles.header}>
                <Link href="/pinterest-ish" className={styles.logo}>
                    <span className={styles.logoIcon}>P</span>
                    Pinterest-ish
                </Link>

                <nav className={styles.nav}>
                    <Link href="/pinterest-ish" className={styles.navLink}>
                        Home
                    </Link>
                    <Link
                        href="/pinterest-ish/create"
                        className={`${styles.navLink} ${styles.navLinkActive}`}
                    >
                        Create
                    </Link>
                </nav>

                <div style={{ width: "120px" }}></div>
            </header>

            {/* Main Content */}
            <main className={styles.createContainer}>
                <h1 className={styles.createTitle}>Create New Post</h1>

                {/* Success Message */}
                {success && (
                    <div className={styles.successMessage}>
                        🎉 Post created successfully! Redirecting...
                    </div>
                )}

                {/* Error Message */}
                {error && <div className={styles.error}>{error}</div>}

                <form onSubmit={handleSubmit} className={styles.createForm}>
                    {/* Image Upload */}
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Image *</label>

                        {!imagePreview ? (
                            <div
                                className={styles.imageUpload}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className={styles.imageUploadIcon}>📷</div>
                                <div className={styles.imageUploadText}>
                                    Click to upload an image
                                </div>
                                <div className={styles.imageUploadHint}>
                                    JPG, PNG, GIF or WebP (max 10MB)
                                </div>
                            </div>
                        ) : (
                            <div className={styles.imagePreview}>
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className={styles.imagePreviewImg}
                                />
                                <button
                                    type="button"
                                    className={styles.imagePreviewRemove}
                                    onClick={removeImage}
                                >
                                    ×
                                </button>
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageSelect}
                            className={styles.hiddenInput}
                        />
                    </div>

                    {/* Title */}
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Add a title for your post"
                            className={styles.formInput}
                            maxLength={255}
                        />
                    </div>

                    {/* Description */}
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Tell everyone what your post is about"
                            className={styles.formTextarea}
                        />
                    </div>

                    {/* Tags */}
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Tags</label>
                        <input
                            type="text"
                            name="tags"
                            value={formData.tags}
                            onChange={handleChange}
                            placeholder="art, illustration, design"
                            className={styles.formInput}
                        />
                        <div className={styles.formHint}>
                            Separate tags with commas
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                    >
                        {loading ? "Creating..." : "Create Post"}
                    </button>
                </form>
            </main>

            {/* Bottom Navigation - Mobile Only */}
            <nav className={styles.bottomNav}>
                <div className={styles.bottomNavContent}>
                    <Link href="/pinterest-ish" className={styles.bottomNavItem}>
                        <span className={styles.bottomNavIcon}>🏠</span>
                        <span className={styles.bottomNavLabel}>Home</span>
                    </Link>
                    <Link href="/pinterest-ish/create" className={`${styles.bottomNavCreateBtn}`}>
                        +
                    </Link>
                    <Link href="/pinterest-ish" className={styles.bottomNavItem}>
                        <span className={styles.bottomNavIcon}>👤</span>
                        <span className={styles.bottomNavLabel}>Profile</span>
                    </Link>
                </div>
            </nav>
        </div>
    );
}
