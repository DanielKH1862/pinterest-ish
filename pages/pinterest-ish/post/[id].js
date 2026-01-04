import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import styles from "../pinterest-ish.module.css";
import config from "../../../lib/config";

export default function PostDetail() {
    const router = useRouter();
    const { id } = router.query;

    const [post, setPost] = useState(null);
    const [relatedPosts, setRelatedPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch post details
    const fetchPost = async (postId) => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`${config.API_BASE_URL}/posts/${postId}`);

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error("Post not found");
                }
                throw new Error("Failed to fetch post");
            }

            const data = await response.json();
            setPost(data);

            // Fetch related posts
            fetchRelatedPosts(postId);
        } catch (err) {
            setError(err.message);
            console.error("Error fetching post:", err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch related posts
    const fetchRelatedPosts = async (postId) => {
        try {
            const response = await fetch(
                `${config.API_BASE_URL}/posts/${postId}/related`
            );

            if (response.ok) {
                const data = await response.json();
                setRelatedPosts(data);
            }
        } catch (err) {
            console.error("Error fetching related posts:", err);
        }
    };

    // Load post when ID changes
    useEffect(() => {
        if (id) {
            fetchPost(id);
        }
    }, [id]);

    // Get image URL
    const getImageUrl = (imagePath) => {
        return `${config.STORAGE_BASE_URL}/${imagePath}`;
    };

    // Get author initials
    const getAuthorInitial = (name) => {
        if (!name) return "A";
        return name.charAt(0).toUpperCase();
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <Head>
                    <title>Loading... | Pinterest-ish</title>
                </Head>
                <header className={styles.header}>
                    <Link href="/pinterest-ish" className={styles.logo}>
                        <span className={styles.logoIcon}>P</span>
                        Pinterest-ish
                    </Link>
                </header>
                <div className={styles.loading}>
                    <div className={styles.spinner}></div>
                    <p>Loading post...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <Head>
                    <title>Error | Pinterest-ish</title>
                </Head>
                <header className={styles.header}>
                    <Link href="/pinterest-ish" className={styles.logo}>
                        <span className={styles.logoIcon}>P</span>
                        Pinterest-ish
                    </Link>
                </header>
                <main className={styles.main}>
                    <div className={styles.error}>{error}</div>
                    <Link href="/pinterest-ish">
                        <button className={styles.loadMoreButton}>Back to Home</button>
                    </Link>
                </main>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <Head>
                <title>{post?.title || "Post"} | Pinterest-ish</title>
                <meta name="description" content={post?.description || ""} />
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
                <Link href="/pinterest-ish" className={styles.backButton}>
                    ← Back to Gallery
                </Link>

                {post && (
                    <>
                        <div className={styles.detailContainer}>
                            {/* Image Section */}
                            <div className={styles.detailImageSection}>
                                <img
                                    src={getImageUrl(post.image_path)}
                                    alt={post.title}
                                    className={styles.detailImage}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect width='600' height='400' fill='%23f0f0f0'/%3E%3Ctext x='300' y='180' text-anchor='middle' fill='%23999' font-family='Arial' font-size='20'%3EImage Not Found%3C/text%3E%3Ctext x='300' y='210' text-anchor='middle' fill='%23ccc' font-family='Arial' font-size='14'%3EThis image may have been deleted%3C/text%3E%3C/svg%3E";
                                    }}
                                />
                            </div>

                            {/* Info Section */}
                            <div className={styles.detailInfoSection}>
                                <h1 className={styles.detailTitle}>{post.title}</h1>

                                {post.description && (
                                    <p className={styles.detailDescription}>{post.description}</p>
                                )}

                                {/* Tags */}
                                {post.tags && post.tags.length > 0 && (
                                    <div className={styles.detailTags}>
                                        {post.tags.map((tag) => (
                                            <span key={tag.id} className={styles.detailTag}>
                                                #{tag.name}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Author */}
                                <div className={styles.authorSection}>
                                    <div className={styles.authorAvatar}>
                                        {post.user
                                            ? getAuthorInitial(post.user.name)
                                            : "A"}
                                    </div>
                                    <div>
                                        <div className={styles.authorName}>
                                            {post.user?.name || "Anonymous"}
                                        </div>
                                        <div className={styles.authorLabel}>Creator</div>
                                    </div>
                                </div>

                                {/* Save Button */}
                                <button
                                    className={styles.submitButton}
                                    style={{ marginTop: "1.5rem" }}
                                    onClick={() => alert("Saved!")}
                                >
                                    Save to Collection
                                </button>
                            </div>
                        </div>

                        {/* Related Posts */}
                        {relatedPosts.length > 0 && (
                            <div className={styles.relatedSection}>
                                <h2 className={styles.relatedTitle}>More Like This</h2>
                                <div className={styles.relatedGrid}>
                                    {relatedPosts.map((relatedPost) => (
                                        <Link
                                            key={relatedPost.id}
                                            href={`/pinterest-ish/post/${relatedPost.id}`}
                                            className={styles.relatedCard}
                                        >
                                            <img
                                                src={getImageUrl(relatedPost.image_path)}
                                                alt={relatedPost.title}
                                                className={styles.relatedCardImage}
                                                loading="lazy"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23f0f0f0'/%3E%3Ctext x='100' y='100' text-anchor='middle' fill='%23999' font-family='Arial' font-size='12'%3EImage Not Found%3C/text%3E%3C/svg%3E";
                                                }}
                                            />
                                            <div className={styles.relatedCardTitle}>
                                                {relatedPost.title}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
