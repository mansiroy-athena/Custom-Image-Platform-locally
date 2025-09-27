import React, { useState, useRef, useEffect } from 'react';
import MLService from '../services/mlService.js';

const PredictPage = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [modelInfo, setModelInfo] = useState({
    accuracy: 0,
    classes: 0,
    lastTrained: 'Never'
  });
  const fileInputRef = useRef(null);

  // Load model information on component mount
  useEffect(() => {
    const loadModelInfo = () => {
      try {
        const trainingResults = localStorage.getItem('training_results');
        if (trainingResults) {
          const data = JSON.parse(trainingResults);
          
          // Get categories from training results or from saved images
          let categories = [];
          if (data.categories && data.categories.length > 0) {
            categories = data.categories;
          } else {
            // Fallback: get categories from saved images
            const savedImages = [];
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              if (key && key.startsWith('image_')) {
                const imageData = JSON.parse(localStorage.getItem(key));
                if (imageData.category && !savedImages.find(img => img.category === imageData.category)) {
                  savedImages.push({ category: imageData.category });
                }
              }
            }
            categories = savedImages.map(img => img.category);
          }
          
          const modelInfo = {
            accuracy: data.metrics ? (data.metrics.accuracy * 100).toFixed(1) : 0,
            classes: categories.length,
            lastTrained: data.timestamp ? new Date(data.timestamp).toLocaleString() : 'Unknown'
          };
          
          console.log('🔍 Model info loaded:', modelInfo);
          console.log('🔍 Categories found:', categories);
          setModelInfo(modelInfo);
        }
      } catch (error) {
        console.error('Error loading model info:', error);
      }
    };
    
    loadModelInfo();
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = {
          file,
          preview: e.target.result,
          name: file.name
        };
        console.log('🖼️ Image selected:', imageData.name);
        setSelectedImage(imageData);
        setPrediction(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const predictImage = async () => {
    if (!selectedImage) return;
    
    setIsPredicting(true);
    
    try {
      // Check if model is trained
      const trainingResults = localStorage.getItem('training_results');
      if (!trainingResults) {
        alert('No trained model found. Please train a model first.');
        setIsPredicting(false);
        return;
      }
      
      // Create image element from preview
      const img = new Image();
      img.src = selectedImage.preview;
      
      // Wait for image to load
      await new Promise(resolve => {
        img.onload = resolve;
      });
      
      // Use frontend ML service for prediction
      const result = await MLService.predictImage(img);
      
      // Add colors to predictions
      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
      const predictionsWithColors = Object.entries(result.allProbabilities).map(([category, probability], index) => ({
        category,
        probability,
        color: colors[index % colors.length]
      }));
      
      setPrediction({
        predictions: predictionsWithColors,
        topPrediction: result.predictedClass,
        confidence: result.confidence
      });
      
      console.log('✅ Prediction completed:', result);
      
    } catch (error) {
      console.error('Error predicting image:', error);
      alert('Error predicting image: ' + error.message);
    } finally {
      setIsPredicting(false);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setPrediction(null);
  };

  // Debug: Log selectedImage state
  console.log('🔍 Current selectedImage state:', selectedImage);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-800">Predict Images</h1>
        <p className="text-xl text-gray-600">Upload an image and get instant predictions using your trained model</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Upload Image</h2>
            
            {!selectedImage ? (
              <div
                className={`border-3 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
                  dragActive 
                    ? 'border-primary-500 bg-primary-50 scale-105' 
                    : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-primary-600">
                      <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      Drop image here or click to browse
                    </h3>
                    <p className="text-gray-600">Support for JPG, PNG, GIF, and WebP formats</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative">
                  <img 
                    src={selectedImage.preview} 
                    alt={selectedImage.name}
                    className="w-full h-64 object-cover rounded-xl"
                  />
                  <button
                    onClick={clearImage}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                      <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </button>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">{selectedImage.name}</p>
                  <button
                    onClick={predictImage}
                    disabled={isPredicting}
                    className="px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto shadow-lg hover:shadow-xl"
                  >
                    {isPredicting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Predicting...</span>
                      </>
                    ) : (
                      <>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                          <path d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.3 0 2.52.28 3.63.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>Predict Image</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
            
          
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
            />
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {prediction ? (
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Prediction Results</h2>
              
              {/* Top Prediction */}
              <div className="text-center mb-8">
                <div className="text-4xl font-bold text-primary-600 mb-2">
                  {prediction.topPrediction}
                </div>
                <div className="text-2xl text-gray-600 mb-4">
                  {(prediction.confidence * 100).toFixed(1)}% confidence
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-purple-600 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${prediction.confidence * 100}%` }}
                  />
                </div>
              </div>

              {/* All Predictions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">All Predictions</h3>
                {prediction.predictions.map((pred, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-700">{pred.category}</span>
                      <span className="font-semibold text-gray-900">
                        {(pred.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="h-3 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${pred.probability * 100}%`,
                          backgroundColor: pred.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              <div className="text-center py-12">
                <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                    <path d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.3 0 2.52.28 3.63.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No Prediction Yet</h3>
                <p className="text-gray-600">Upload an image to get started with predictions</p>
              </div>
            </div>
          )}

          {/* Model Info */}
          <div className="bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-gray-900">Model Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-700">Model Type:</span>
                <span className="ml-2 font-medium text-gray-900">CNN</span>
              </div>
              <div>
                <span className="text-gray-700">Accuracy:</span>
                <span className="ml-2 font-medium text-gray-900">{modelInfo.accuracy}%</span>
              </div>
              <div>
                <span className="text-gray-700">Classes:</span>
                <span className="ml-2 font-medium text-gray-900">{modelInfo.classes}</span>
              </div>
              <div>
                <span className="text-gray-700">Last Trained:</span>
                <span className="ml-2 font-medium text-gray-900">{modelInfo.lastTrained}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictPage;
