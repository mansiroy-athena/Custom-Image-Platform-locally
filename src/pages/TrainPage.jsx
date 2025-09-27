import React, { useState, useEffect } from 'react';
import MLService from '../services/mlService.js';

const TrainPage = () => {
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [totalEpochs, setTotalEpochs] = useState(50);
  const [trainingCompleted, setTrainingCompleted] = useState(false);
  const [trainingHistory, setTrainingHistory] = useState({
    accuracy: [],
    loss: [],
    val_accuracy: [],
    val_loss: []
  });
  const [modelMetrics, setModelMetrics] = useState(null);
  const [trainingConfig, setTrainingConfig] = useState({
    epochs: 50,
    batchSize: 32,
    learningRate: 0.001,
    validationSplit: 0.2
  });

  // Update total epochs when training config changes
  useEffect(() => {
    setTotalEpochs(trainingConfig.epochs);
  }, [trainingConfig.epochs]);

  // No need to poll since we're using frontend-only training

  // Test functions removed - using frontend-only training

  const startTraining = async () => {
    try {
      setIsTraining(true);
      setTrainingProgress(0);
      setCurrentEpoch(0);
      setTotalEpochs(trainingConfig.epochs);
      
      // Get saved images from localStorage
      const savedImages = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('image_')) {
          const imageData = JSON.parse(localStorage.getItem(key));
          savedImages.push(imageData);
        }
      }
      
      console.log(`🚀 Starting frontend-only training with ${savedImages.length} images:`, savedImages);
      
      if (savedImages.length < 2) {
        alert('Not enough images for training. Please upload and save at least 2 images first.');
        setIsTraining(false);
        return;
      }
      
      // Simulate progress updates
      let currentEpochCount = 0;
      const progressInterval = setInterval(() => {
        currentEpochCount++;
        
        // Stop when we reach the total epochs
        if (currentEpochCount >= trainingConfig.epochs) {
          clearInterval(progressInterval);
          return;
        }
        
        setCurrentEpoch(currentEpochCount);
        
        // Calculate progress based on current epoch vs total epochs
        const epochProgress = (currentEpochCount / trainingConfig.epochs) * 100;
        setTrainingProgress(Math.min(epochProgress, 95)); // Cap at 95% until training completes
      }, 1000); // Slower interval to match real training time
      
      // Train model using frontend ML service
      const result = await MLService.trainModel(savedImages);
      
      // Clear interval and set final progress
      clearInterval(progressInterval);
      setTrainingProgress(100);
      setCurrentEpoch(trainingConfig.epochs);
      
      console.log('🎯 UI State Update: Progress=100%, Epochs=' + trainingConfig.epochs + '/' + trainingConfig.epochs);
      
      // Add a small delay to show final progress before completing
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (result.success) {
        console.log('✅ Training completed successfully!');
        console.log('📊 Metrics:', result.metrics);
        
        // Store training results in localStorage
        localStorage.setItem('training_results', JSON.stringify({
          metrics: result.metrics,
          history: result.history,
          categories: result.categories,
          timestamp: new Date().toISOString()
        }));
        
        setModelMetrics(result.metrics);
        setTrainingHistory(result.history);
        
        // Dispatch training completed event
        window.dispatchEvent(new CustomEvent('trainingCompleted', { 
          detail: { 
            metrics: result.metrics,
            history: result.history,
            categories: result.categories
          } 
        }));
        
        setTrainingCompleted(true);
        console.log('🎯 UI State Update: Training completed, showing completion state');
        alert(`Training completed successfully!\nAccuracy: ${(result.metrics.accuracy * 100).toFixed(1)}%`);
        
        // Hide completion state after showing results
        setTimeout(() => {
          setTrainingCompleted(false);
          console.log('🎯 UI State Update: Hiding completion state');
        }, 3000);
      } else {
        throw new Error(result.error);
      }
      
    } catch (error) {
      console.error('❌ Training failed:', error);
      alert('Training failed: ' + error.message);
    } finally {
      setIsTraining(false);
    }
  };


  const stopTraining = () => {
    setIsTraining(false);
  };

  const resetTraining = () => {
    setIsTraining(false);
    setTrainingProgress(0);
    setCurrentEpoch(0);
    setTrainingCompleted(false);
    setTrainingHistory({ accuracy: [], loss: [], val_accuracy: [], val_loss: [] });
    setModelMetrics(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-800">Train CNN Model</h1>
        <p className="text-xl text-gray-600">Configure and train your convolutional neural network for image classification</p>
      </div>

      {/* Training Configuration */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">Training Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Epochs</label>
            <input
              type="number"
              value={trainingConfig.epochs}
              onChange={(e) => setTrainingConfig(prev => ({ ...prev, epochs: parseInt(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={isTraining}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Batch Size</label>
            <select
              value={trainingConfig.batchSize}
              onChange={(e) => setTrainingConfig(prev => ({ ...prev, batchSize: parseInt(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={isTraining}
            >
              <option value={16}>16</option>
              <option value={32}>32</option>
              <option value={64}>64</option>
              <option value={128}>128</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Learning Rate</label>
            <select
              value={trainingConfig.learningRate}
              onChange={(e) => setTrainingConfig(prev => ({ ...prev, learningRate: parseFloat(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={isTraining}
            >
              <option value={0.0001}>0.0001</option>
              <option value={0.001}>0.001</option>
              <option value={0.01}>0.01</option>
              <option value={0.1}>0.1</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Validation Split</label>
            <select
              value={trainingConfig.validationSplit}
              onChange={(e) => setTrainingConfig(prev => ({ ...prev, validationSplit: parseFloat(e.target.value) }))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={isTraining}
            >
              <option value={0.1}>10%</option>
              <option value={0.2}>20%</option>
              <option value={0.3}>30%</option>
            </select>
          </div>
        </div>
      </div>

      {/* Frontend-only training - no backend needed */}

      {/* Training Controls */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {!isTraining ? (
            <button 
              onClick={startTraining} 
              className="px-8 py-4 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-colors flex items-center space-x-2"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Start Training</span>
            </button>
          ) : (
            <button 
              onClick={stopTraining} 
              className="px-8 py-4 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors flex items-center space-x-2"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <span>Stop Training</span>
            </button>
          )}
          <button 
            onClick={resetTraining} 
            className="px-8 py-4 bg-gray-500 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors flex items-center space-x-2"
            disabled={isTraining}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M1 4v6h6M23 20v-6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Training Progress */}
      {(isTraining || trainingCompleted) && (
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6">Training Progress</h3>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center p-6 bg-gray-50 rounded-xl">
                <div className="text-3xl font-bold text-primary-600 mb-2">
                  {currentEpoch} / {totalEpochs}
                </div>
                <p className="text-gray-600">Epoch</p>
              </div>
              <div className="text-center p-6 bg-gray-50 rounded-xl">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {Math.round(trainingProgress)}%
                </div>
                <p className="text-gray-600">Progress</p>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-gradient-to-r from-primary-500 to-purple-600 h-4 rounded-full transition-all duration-500"
                style={{ width: `${trainingProgress}%` }}
              />
            </div>
            
            {isTraining ? (
              <div className="flex items-center justify-center space-x-2 text-primary-600">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                <span className="font-medium">Training in progress...</span>
              </div>
            ) : trainingCompleted ? (
              <div className="flex items-center justify-center space-x-2 text-green-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span className="font-medium">Training completed successfully!</span>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Training Charts */}
      {trainingHistory && trainingHistory.accuracy && trainingHistory.accuracy.length > 0 && (
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6">Training Curves</h3>
          <div className="h-96">
            <svg width="100%" height="100%" viewBox="0 0 800 350" className="overflow-visible">
              {/* Grid lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Accuracy curve */}
                    <polyline
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="3"
                      points={trainingHistory.accuracy.length > 1 ? trainingHistory.accuracy.map((acc, i) => 
                        `${(i * 800) / (trainingHistory.accuracy.length - 1)},${350 - (acc * 350)}`
                      ).join(' ') : '0,350 800,350'}
                    />
              
              {/* Loss curve */}
              <polyline
                fill="none"
                stroke="#EF4444"
                strokeWidth="3"
                points={trainingHistory.loss.length > 1 ? trainingHistory.loss.map((loss, i) => 
                  `${(i * 800) / (trainingHistory.loss.length - 1)},${350 - (loss * 175)}`
                ).join(' ') : '0,350 800,350'}
              />
              
              {/* Data points */}
              {trainingHistory.accuracy.length > 1 && trainingHistory.accuracy.map((acc, i) => (
                <circle
                  key={`acc-${i}`}
                  cx={(i * 800) / (trainingHistory.accuracy.length - 1)}
                  cy={350 - (acc * 350)}
                  r="4"
                  fill="#3B82F6"
                />
              ))}
              
              {trainingHistory.loss.length > 1 && trainingHistory.loss.map((loss, i) => (
                <circle
                  key={`loss-${i}`}
                  cx={(i * 800) / (trainingHistory.loss.length - 1)}
                  cy={350 - (loss * 175)}
                  r="4"
                  fill="#EF4444"
                />
              ))}
              
              {/* Legend */}
              <g transform="translate(20, 20)">
                <rect x="0" y="0" width="12" height="3" fill="#3B82F6"/>
                <text x="20" y="12" fontSize="14" fill="#374151" fontWeight="500">Accuracy</text>
                <rect x="0" y="20" width="12" height="3" fill="#EF4444"/>
                <text x="20" y="32" fontSize="14" fill="#374151" fontWeight="500">Loss</text>
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* Model Results */}
      {modelMetrics && (
        <div className="space-y-8">
          {/* Performance Metrics */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">Model Performance</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {(modelMetrics.accuracy * 100).toFixed(1)}%
                </div>
                <p className="text-gray-600 font-medium">Accuracy</p>
              </div>
              <div className="text-center p-6 bg-green-50 rounded-xl">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {(modelMetrics.precision * 100).toFixed(1)}%
                </div>
                <p className="text-gray-600 font-medium">Precision</p>
              </div>
              <div className="text-center p-6 bg-purple-50 rounded-xl">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {(modelMetrics.recall * 100).toFixed(1)}%
                </div>
                <p className="text-gray-600 font-medium">Recall</p>
              </div>
              <div className="text-center p-6 bg-orange-50 rounded-xl">
                <div className="text-3xl font-bold text-orange-600 mb-2">
                  {(modelMetrics.f1Score * 100).toFixed(1)}%
                </div>
                <p className="text-gray-600 font-medium">F1-Score</p>
              </div>
            </div>
          </div>
          
          {/* Confusion Matrix */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">Confusion Matrix</h3>
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                <table className="min-w-full">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 text-sm font-medium text-gray-500"></th>
                      <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center">Class 1</th>
                      <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center">Class 2</th>
                      <th className="px-4 py-2 text-sm font-medium text-gray-500 text-center">Class 3</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modelMetrics.trainingConfusionMatrix && modelMetrics.trainingConfusionMatrix.length > 0 ? (
                      modelMetrics.trainingConfusionMatrix.map((row, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2 text-sm font-medium text-gray-500 text-right">
                          Class {i + 1}
                        </td>
                        {row.map((cell, j) => (
                          <td 
                            key={j} 
                            className={`px-4 py-2 text-center text-sm font-medium ${
                              i === j 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-50 text-gray-700'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                          No confusion matrix data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainPage;