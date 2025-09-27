// API service for connecting to Flask backend
const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  // Upload images
  static async uploadImages(formData) {
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  }

  // Train model
  static async trainModel(config) {
    const response = await fetch(`${API_BASE_URL}/train`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  // Train model with images
  static async trainModelWithImages(config, images) {
    console.log('📤 API: Sending request to train-with-images');
    console.log('📤 API: Config:', config);
    console.log('📤 API: Images count:', images.length);
    
    const response = await fetch(`${API_BASE_URL}/train-with-images`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        config,
        images
      }),
    });
    
    console.log('📥 API: Response status:', response.status);
    console.log('📥 API: Response ok:', response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('📥 API: Error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const result = await response.json();
    console.log('📥 API: Success response:', result);
    return result;
  }

  // Get training status
  static async getTrainingStatus() {
    const response = await fetch(`${API_BASE_URL}/training/status`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  // Predict image
  static async predictImage(formData) {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  }

  // Get dashboard data
  static async getDashboardData() {
    const response = await fetch(`${API_BASE_URL}/dashboard`);
    return response.json();
  }

  // Get categories
  static async getCategories() {
    const response = await fetch(`${API_BASE_URL}/categories`);
    return response.json();
  }

  // Add category
  static async addCategory(category) {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: category }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  // Test backend connection
  static async testBackend() {
    console.log('🧪 Testing backend connection...');
    const response = await fetch(`${API_BASE_URL}/test`);
    return response.json();
  }

  // Test backend POST connection
  static async testBackendPost() {
    console.log('🧪 Testing backend POST connection...');
    const response = await fetch(`${API_BASE_URL}/test-post`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ test: 'data' }),
    });
    return response.json();
  }

  // Sync data from frontend to backend
  static async syncData(images, categories) {
    console.log('🔄 Syncing data to backend...');
    console.log('🔄 Images count:', images.length);
    console.log('🔄 Categories:', categories);
    
    const response = await fetch(`${API_BASE_URL}/sync-data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ images, categories }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('❌ Sync error response:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    const result = await response.json();
    console.log('✅ Sync success response:', result);
    return result;
  }
}

export default ApiService;
