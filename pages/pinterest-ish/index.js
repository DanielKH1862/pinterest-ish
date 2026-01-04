import Head from "next/head";
import Link from "next/link";
import { useState, useEffect } from "react";
import styles from "./pinterest-ish.module.css";
import config from "../../lib/config";

export default function PinterestHome() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    // Fetch posts from API
    const fetchPosts = async (pageNum = 1, append = false) => {
        try {
            if (append) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }
            setError(null);

            const response = await fetch(
                `${config.API_BASE_URL}/posts?page=${pageNum}&per_page=12`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch posts");
            }

            const result = await response.json();

            if (append) {
                setPosts((prev) => [...prev, ...result.data]);
            } else {
                setPosts(result.data);
            }

            setHasMore(result.meta.has_more);
            setPage(pageNum);
        } catch (err) {
            setError(err.message);
            console.error("Error fetching posts:", err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // Load more posts
    const loadMore = () => {
        if (!loadingMore && hasMore) {
            fetchPosts(page + 1, true);
        }
    };

    // Initial load
    useEffect(() => {
        fetchPosts();
    }, []);

    // Get image URL
    const getImageUrl = (imagePath) => {
        return `${config.STORAGE_BASE_URL}/${imagePath}`;
    };

    return (
        <div className={styles.container}>
            <Head>
                <title>Pinterest-ish | Green Theme Gallery</title>
                <meta
                    name="description"
                    content="A beautiful Pinterest-inspired gallery with a refreshing green theme"
                />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            {/* Header */}
            <header className={styles.header}>
                <Link href="/pinterest-ish" className={styles.logo}>
                    <span className={styles.logoIcon}>P</span>
                    Pinterest-ish
                </Link>

                <nav className={styles.nav}>
                    <Link
                        href="/pinterest-ish"
                        className={`${styles.navLink} ${styles.navLinkActive}`}
                    >
                        Home
                    </Link>
                    <Link href="/pinterest-ish/create" className={styles.navLink}>
                        Create
                    </Link>
                </nav>

                <Link href="/pinterest-ish/create">
                    <button className={styles.createButton}>
                        <span>+</span> Create Post
                    </button>
                </Link>
            </header>

            {/* Main Content */}
            <main className={styles.main}>
                <h1 className={styles.pageTitle}>Discover Inspiration</h1>

                {/* Loading State */}
                {loading && (
                    <div className={styles.loading}>
                        <div className={styles.spinner}></div>
                        <p>Loading posts...</p>
                    </div>
                )}

                {/* Error State */}
                {error && <div className={styles.error}>Error: {error}</div>}

                {/* Empty State */}
                {!loading && !error && posts.length === 0 && (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyStateIcon}>🌿</div>
                        <p className={styles.emptyStateText}>No posts yet</p>
                        <Link href="/pinterest-ish/create">
                            <button className={styles.createButton}>
                                Create the first post
                            </button>
                        </Link>
                    </div>
                )}

                {/* Masonry Grid */}
                {!loading && posts.length > 0 && (
                    <div className={styles.masonryGrid}>
                        {posts.map((post) => (
                            <Link
                                key={post.id}
                                href={`/pinterest-ish/post/${post.id}`}
                                className={styles.card}
                            >
                                <div className={styles.cardImageWrapper}>
                                    <img
                                        src={getImageUrl(post.image_path)}
                                        alt={post.title}
                                        className={styles.cardImage}
                                        loading="lazy"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f0f0f0'/%3E%3Ctext x='200' y='140' text-anchor='middle' fill='%23999' font-family='Arial' font-size='16'%3EImage Not Found%3C/text%3E%3Ctext x='200' y='165' text-anchor='middle' fill='%23ccc' font-family='Arial' font-size='12'%3EThis image may have been deleted%3C/text%3E%3C/svg%3E";
                                        }}
                                    />
                                    <div className={styles.cardOverlay}>
                                        <span className={styles.cardTitle}>{post.title}</span>
                                    </div>
                                    <button
                                        className={styles.saveButton}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            alert("Saved!");
                                        }}
                                    >
                                        Save
                                    </button>
                                </div>
                                <div className={styles.cardContent}>
                                    <div className={styles.cardContentTitle}>{post.title}</div>
                                    {post.tags && post.tags.length > 0 && (
                                        <div className={styles.tags}>
                                            {post.tags.slice(0, 3).map((tag) => (
                                                <span key={tag.id} className={styles.tag}>
                                                    {tag.name}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Load More Button */}
                {!loading && hasMore && posts.length > 0 && (
                    <div className={styles.loadMoreWrapper}>
                        <button
                            className={styles.loadMoreButton}
                            onClick={loadMore}
                            disabled={loadingMore}
                        >
                            {loadingMore ? "Loading..." : "Load More"}
                        </button>
                    </div>
                )}
            </main>

            {/* Bottom Navigation - Mobile Only */}
            <nav className={styles.bottomNav}>
                <div className={styles.bottomNavContent}>
                    <Link href="/pinterest-ish" className={`${styles.bottomNavItem} ${styles.bottomNavItemActive}`}>
                        <span className={styles.bottomNavIcon}>🏠</span>
                        <span className={styles.bottomNavLabel}>Home</span>
                    </Link>
                    <Link href="/pinterest-ish/create" className={styles.bottomNavCreateBtn}>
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
