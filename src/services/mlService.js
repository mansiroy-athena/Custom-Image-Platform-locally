// Frontend-only ML service using TensorFlow.js
// Note: TensorFlow.js is loaded via CDN in index.html

class MLService {
  constructor() {
    this.model = null;
    this.labelEncoder = new Map();
    this.categories = [];
    this.trainingHistory = {
      accuracy: [],
      loss: [],
      val_accuracy: [],
      val_loss: []
    };
    this.predictionHistory = []; // Track actual user predictions
  }

  // Preprocess image for training
  preprocessImage(imageElement) {
    return window.tf.tidy(() => {
      // Convert to tensor and resize to 64x64
      let tensor = window.tf.browser.fromPixels(imageElement);
      tensor = window.tf.image.resizeBilinear(tensor, [64, 64]);
      tensor = tensor.div(255.0); // Normalize to 0-1
      return tensor.expandDims(0); // Add batch dimension
    });
  }

  // Extract features from image for CNN
  extractFeatures(imageElement) {
    return window.tf.tidy(() => {
      const tensor = this.preprocessImage(imageElement);
      
      // For CNN, we want to use the actual image data
      // Resize to a consistent size for CNN input
      const resized = window.tf.image.resizeBilinear(tensor, [64, 64]);
      
      // Convert to grayscale for simplicity (single channel)
      const gray = resized.mean(3, true);
      
      // Flatten the image data for CNN processing
      const flattened = gray.reshape([-1]);
      
      // Ensure we have exactly 4096 features (64x64x1)
      const features = flattened.dataSync();
      
      // Pad or truncate to exactly 4096 features
      const paddedFeatures = new Array(4096).fill(0);
      for (let i = 0; i < Math.min(features.length, 4096); i++) {
        paddedFeatures[i] = features[i];
      }
      
      return paddedFeatures;
    });
  }

  // Train model with uploaded images
  async trainModel(imagesData) {
    console.log('🚀 Starting frontend-only training with', imagesData.length, 'images');
    
    // Check if TensorFlow.js is loaded
    if (typeof window.tf === 'undefined') {
      throw new Error('TensorFlow.js not loaded. Please refresh the page and try again.');
    }
    
    try {
      // Extract features and labels
      const features = [];
      const labels = [];
      
      for (const imgData of imagesData) {
        if (imgData.base64Image) {
          // Create image element from base64
          const img = new Image();
          img.src = imgData.base64Image;
          await new Promise(resolve => {
            img.onload = resolve;
          });
          
          // Extract features
          const imgFeatures = this.extractFeatures(img);
          features.push(imgFeatures);
          labels.push(imgData.category);
        }
      }
      
      if (features.length < 2) {
        throw new Error('Need at least 2 images for training');
      }
      
      // Create label encoder
      this.categories = [...new Set(labels)];
      this.categories.forEach((cat, index) => {
        this.labelEncoder.set(cat, index);
      });
      
      console.log('📊 Categories found:', this.categories);
      console.log('📊 Features extracted:', features.length);
      
      // Convert to tensors
      const X = window.tf.stack(features);
      const y = window.tf.oneHot(
        labels.map(label => this.labelEncoder.get(label)),
        this.categories.length
      );
      
      // Validate feature length
      const expectedFeatures = 4096; // 64x64x1
      if (features[0].length !== expectedFeatures) {
        console.warn(`⚠️ Feature length mismatch. Expected ${expectedFeatures}, got ${features[0].length}`);
      }
      
      // Create CNN model for image classification
      try {
        this.model = window.tf.sequential({
          layers: [
            // Reshape input to image format (height, width, channels)
            window.tf.layers.reshape({
              inputShape: [expectedFeatures],
              targetShape: [64, 64, 1] // 64x64 grayscale image
            }),
            
            // First Convolutional Layer
            window.tf.layers.conv2d({
              filters: 32,
              kernelSize: 3,
              activation: 'relu',
              padding: 'same'
            }),
            window.tf.layers.maxPooling2d({
              poolSize: 2
            }),
            window.tf.layers.dropout({ rate: 0.25 }),
            
            // Second Convolutional Layer
            window.tf.layers.conv2d({
              filters: 64,
              kernelSize: 3,
              activation: 'relu',
              padding: 'same'
            }),
            window.tf.layers.maxPooling2d({
              poolSize: 2
            }),
            window.tf.layers.dropout({ rate: 0.25 }),
            
            // Third Convolutional Layer
            window.tf.layers.conv2d({
              filters: 128,
              kernelSize: 3,
              activation: 'relu',
              padding: 'same'
            }),
            window.tf.layers.maxPooling2d({
              poolSize: 2
            }),
            window.tf.layers.dropout({ rate: 0.25 }),
            
            // Flatten layer
            window.tf.layers.flatten(),
            
            // Dense layers for classification
            window.tf.layers.dense({
              units: 512,
              activation: 'relu'
            }),
            window.tf.layers.dropout({ rate: 0.5 }),
            
            window.tf.layers.dense({
              units: 128,
              activation: 'relu'
            }),
            window.tf.layers.dropout({ rate: 0.5 }),
            
            // Output layer
            window.tf.layers.dense({
              units: this.categories.length,
              activation: 'softmax'
            })
          ]
        });
        
        console.log('✅ CNN model created successfully');
      } catch (modelError) {
        console.error('❌ Error creating CNN model:', modelError);
        throw new Error(`Failed to create CNN model: ${modelError.message}`);
      }
      
      // Compile model
      try {
        this.model.compile({
          optimizer: 'adam',
          loss: 'categoricalCrossentropy',
          metrics: ['accuracy']
        });
        
        console.log('✅ CNN model compiled successfully');
        console.log('🏗️ Model created:', this.model.summary());
      } catch (compileError) {
        console.error('❌ Error compiling CNN model:', compileError);
        throw new Error(`Failed to compile CNN model: ${compileError.message}`);
      }
      
      // Train model
      try {
        console.log('🚀 Starting CNN training...');
        const history = await this.model.fit(X, y, {
          epochs: 50,
          validationSplit: 0.2,
          batchSize: 4,
          callbacks: {
            onEpochEnd: (epoch, logs) => {
              console.log(`Epoch ${epoch + 1}: loss = ${logs.loss.toFixed(4)}, accuracy = ${logs.acc.toFixed(4)}`);
              this.trainingHistory.accuracy.push(logs.acc);
              this.trainingHistory.loss.push(logs.loss);
              if (logs.val_acc) {
                this.trainingHistory.val_accuracy.push(logs.val_acc);
                this.trainingHistory.val_loss.push(logs.val_loss);
              }
            }
          }
        });
        
        console.log('✅ CNN training completed successfully');
      } catch (trainingError) {
        console.error('❌ Error during CNN training:', trainingError);
        throw new Error(`CNN training failed: ${trainingError.message}`);
      }
      
      // Calculate final metrics
      const predictions = this.model.predict(X);
      const predictedLabels = predictions.argMax(1).dataSync();
      const trueLabels = labels.map(label => this.labelEncoder.get(label));
      
      const accuracy = this.calculateAccuracy(trueLabels, predictedLabels);
      const precision = this.calculatePrecision(trueLabels, predictedLabels);
      const recall = this.calculateRecall(trueLabels, predictedLabels);
      const f1Score = this.calculateF1Score(precision, recall);
      const confusionMatrix = this.calculateConfusionMatrix(trueLabels, predictedLabels);
      
      const metrics = {
        accuracy,
        precision,
        recall,
        f1Score,
        trainingConfusionMatrix: confusionMatrix, // Rename to clarify this is from training
        trainingAccuracy: accuracy
      };
      
      console.log('✅ Training completed!');
      console.log('📊 Final metrics:', metrics);
      
      // Store results
      this.trainingHistory = {
        accuracy: this.trainingHistory.accuracy,
        loss: this.trainingHistory.loss,
        val_accuracy: this.trainingHistory.val_accuracy,
        val_loss: this.trainingHistory.val_loss
      };
      
      return {
        success: true,
        metrics,
        history: this.trainingHistory,
        categories: this.categories,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('❌ Training failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  // Predict image category
  async predictImage(imageElement) {
    if (!this.model) {
      throw new Error('Model not trained yet');
    }
    
    // Check if TensorFlow.js is loaded
    if (typeof window.tf === 'undefined') {
      throw new Error('TensorFlow.js not loaded. Please refresh the page and try again.');
    }
    
    try {
      const features = this.extractFeatures(imageElement);
      const prediction = this.model.predict(window.tf.stack([features]));
      const probabilities = prediction.dataSync();
      
      // Get predicted class
      const predictedIndex = prediction.argMax(1).dataSync()[0];
      const predictedClass = this.categories[predictedIndex];
      const confidence = probabilities[predictedIndex];
      
      // Get all probabilities
      const allProbabilities = {};
      this.categories.forEach((cat, index) => {
        allProbabilities[cat] = probabilities[index];
      });
      
      // Store prediction for confusion matrix
      const predictionResult = {
        predictedClass,
        confidence,
        allProbabilities,
        timestamp: new Date().toISOString()
      };
      
      this.predictionHistory.push(predictionResult);
      
      // Store prediction count in localStorage
      const currentCount = parseInt(localStorage.getItem('predictionCount') || '0');
      localStorage.setItem('predictionCount', (currentCount + 1).toString());
      
      return predictionResult;
      
    } catch (error) {
      console.error('❌ Prediction failed:', error);
      throw error;
    }
  }
  
  // Calculate accuracy
  calculateAccuracy(trueLabels, predictedLabels) {
    const correct = trueLabels.filter((label, index) => label === predictedLabels[index]).length;
    return correct / trueLabels.length;
  }
  
  // Calculate precision (macro average)
  calculatePrecision(trueLabels, predictedLabels) {
    const precisionScores = [];
    
    for (let i = 0; i < this.categories.length; i++) {
      const truePositives = trueLabels.filter((label, index) => 
        label === i && predictedLabels[index] === i
      ).length;
      
      const falsePositives = trueLabels.filter((label, index) => 
        label !== i && predictedLabels[index] === i
      ).length;
      
      const precision = truePositives + falsePositives > 0 
        ? truePositives / (truePositives + falsePositives) 
        : 0;
      
      precisionScores.push(precision);
    }
    
    return precisionScores.reduce((sum, score) => sum + score, 0) / precisionScores.length;
  }
  
  // Calculate recall (macro average)
  calculateRecall(trueLabels, predictedLabels) {
    const recallScores = [];
    
    for (let i = 0; i < this.categories.length; i++) {
      const truePositives = trueLabels.filter((label, index) => 
        label === i && predictedLabels[index] === i
      ).length;
      
      const falseNegatives = trueLabels.filter((label, index) => 
        label === i && predictedLabels[index] !== i
      ).length;
      
      const recall = truePositives + falseNegatives > 0 
        ? truePositives / (truePositives + falseNegatives) 
        : 0;
      
      recallScores.push(recall);
    }
    
    return recallScores.reduce((sum, score) => sum + score, 0) / recallScores.length;
  }
  
  // Calculate F1 score
  calculateF1Score(precision, recall) {
    return precision + recall > 0 ? 2 * (precision * recall) / (precision + recall) : 0;
  }
  
  // Calculate confusion matrix
  calculateConfusionMatrix(trueLabels, predictedLabels) {
    const matrix = Array(this.categories.length).fill().map(() => 
      Array(this.categories.length).fill(0)
    );
    
    trueLabels.forEach((trueLabel, index) => {
      const predictedLabel = predictedLabels[index];
      matrix[trueLabel][predictedLabel]++;
    });
    
    return matrix;
  }
  
  // Get prediction-based confusion matrix (only from actual user predictions)
  getPredictionConfusionMatrix() {
    if (this.predictionHistory.length === 0) {
      return [];
    }
    
    // For now, return empty since we don't have true labels for predictions
    // In a real app, you'd need to collect true labels from user feedback
    return [];
  }
  
  // Get prediction statistics
  getPredictionStats() {
    return {
      totalPredictions: this.predictionHistory.length,
      recentPredictions: this.predictionHistory.slice(-10), // Last 10 predictions
      confusionMatrix: this.getPredictionConfusionMatrix()
    };
  }
  
  // Reset prediction count
  resetPredictionCount() {
    localStorage.setItem('predictionCount', '0');
    this.predictionHistory = [];
  }
  
  // Get training status
  getTrainingStatus() {
    return {
      is_training: false,
      progress: 100,
      metrics: this.model ? {
        accuracy: this.trainingHistory.accuracy[this.trainingHistory.accuracy.length - 1] || 0,
        precision: 0, // Will be calculated after training
        recall: 0,
        f1Score: 0,
        confusionMatrix: []
      } : null,
      history: this.trainingHistory,
      categories: this.categories
    };
  }
}

// Export singleton instance
export default new MLService();
