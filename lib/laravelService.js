import apiClient from "./apiClient";

class LaravelService {
  // ========== User Methods ==========

  // Fetch all users
  async getUsers() {
    try {
      const users = await apiClient.get("/users");
      return users;
    } catch (error) {
      console.error("Error fetching users:", error);
      throw error;
    }
  }

  // Fetch a specific user by ID
  async getUser(id) {
    try {
      const user = await apiClient.get(`/users/${id}`);
      return user;
    } catch (error) {
      console.error(`Error fetching user ${id}:`, error);
      throw error;
    }
  }

  // Create a new user
  async createUser(userData) {
    try {
      const user = await apiClient.post("/users", userData);
      return user;
    } catch (error) {
      console.error("Error creating user:", error);
      throw error;
    }
  }

  // Update a user
  async updateUser(id, userData) {
    try {
      const user = await apiClient.put(`/users/${id}`, userData);
      return user;
    } catch (error) {
      console.error(`Error updating user ${id}:`, error);
      throw error;
    }
  }

  // Delete a user
  async deleteUser(id) {
    try {
      const result = await apiClient.delete(`/users/${id}`);
      return result;
    } catch (error) {
      console.error(`Error deleting user ${id}:`, error);
      throw error;
    }
  }

  // ========== Post Methods ==========

  // Fetch paginated posts
  async getPosts(page = 1, perPage = 12) {
    try {
      const result = await apiClient.get(`/posts?page=${page}&per_page=${perPage}`);
      return result;
    } catch (error) {
      console.error("Error fetching posts:", error);
      throw error;
    }
  }

  // Fetch a specific post by ID
  async getPost(id) {
    try {
      const post = await apiClient.get(`/posts/${id}`);
      return post;
    } catch (error) {
      console.error(`Error fetching post ${id}:`, error);
      throw error;
    }
  }

  // Fetch related posts
  async getRelatedPosts(id) {
    try {
      const posts = await apiClient.get(`/posts/${id}/related`);
      return posts;
    } catch (error) {
      console.error(`Error fetching related posts for ${id}:`, error);
      throw error;
    }
  }

  // Create a new post with image
  async createPost(formData) {
    try {
      const post = await apiClient.postFormData("/posts", formData);
      return post;
    } catch (error) {
      console.error("Error creating post:", error);
      throw error;
    }
  }
}

export default new LaravelService();