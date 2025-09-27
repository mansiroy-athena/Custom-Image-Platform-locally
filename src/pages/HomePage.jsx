import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const hasLoadedDashboardRef = useRef(false);
  const [dashboardData, setDashboardData] = useState({
    totalImages: 0,
    categories: [],
    modelAccuracy: 0,
    predictionsMade: 0,
    trainingHistory: {
      accuracy: [],
      loss: [],
      val_accuracy: [],
      val_loss: []
    },
    modelMetrics: null
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    if (hasLoadedDashboardRef.current) {
      console.log('⏳ Dashboard already loaded, skipping useEffect');
      return;
    }
    
    console.log('🚀 Dashboard useEffect triggered');
    hasLoadedDashboardRef.current = true;
    loadDashboardData();
    
    // Listen for training completion events
    const handleTrainingCompleted = () => {
      console.log('Training completed, refreshing dashboard data...');
      loadDashboardData();
    };
    
    window.addEventListener('trainingCompleted', handleTrainingCompleted);
    
    return () => {
      window.removeEventListener('trainingCompleted', handleTrainingCompleted);
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      console.log('🔄 Loading dashboard data from localStorage...');
      setIsRefreshing(true);
      
      // Load local data
      const localData = loadLocalData();
      console.log('📸 Local data:', localData);
      
      // Load training results from localStorage
      const trainingResults = localStorage.getItem('training_results');
      let trainingData = null;
      if (trainingResults) {
        try {
          trainingData = JSON.parse(trainingResults);
          console.log('📊 Training results found:', trainingData);
        } catch (e) {
          console.error('Error parsing training results:', e);
        }
      }
      
      // Check if we have training data
      const hasTrainingData = trainingData && trainingData.metrics && trainingData.metrics.accuracy > 0;
      const isMetricsReliable = hasTrainingData && localData.totalImages >= 2;
      const hasInsufficientData = localData.totalImages < 2;
      
      console.log('🎯 Has training data:', hasTrainingData);
      console.log('🎯 Is metrics reliable:', isMetricsReliable);
      console.log('🎯 Has insufficient data:', hasInsufficientData);
      
      const mergedData = {
        // Use local data for image counts and categories
        totalImages: localData.totalImages,
        categories: localData.categories,
        predictionsMade: parseInt(localStorage.getItem('predictionCount') || '0'),
        // Use training data for metrics
        modelAccuracy: hasTrainingData ? (trainingData.metrics.accuracy * 100) : 0,
        modelMetrics: hasTrainingData ? trainingData.metrics : null,
        trainingHistory: hasTrainingData ? trainingData.history : { accuracy: [], loss: [], val_accuracy: [], val_loss: [] },
        // Add validation flags
        isMetricsReliable,
        hasInsufficientData
      };
      
      console.log('🔄 Merged dashboard data:', mergedData);
      setDashboardData(mergedData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      
      // Load data from localStorage
      const localData = loadLocalData();
      setDashboardData(localData);
    } finally {
      setIsRefreshing(false);
    }
  };

  const loadLocalData = () => {
    try {
      console.log('🔄 Loading local IMAGE data for dashboard...');
      
      // Load saved images from localStorage (ONLY for image counting)
      const savedImages = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('image_')) {
          const imageData = JSON.parse(localStorage.getItem(key));
          savedImages.push(imageData);
        }
      }
      console.log('📸 Found saved images:', savedImages.length);
      console.log('📸 Sample image data:', savedImages[0] ? {
        name: savedImages[0].name,
        category: savedImages[0].category,
        hasBase64: !!savedImages[0].base64Image
      } : 'No images found');

      // Count images by category
      const categoryCounts = {};
      savedImages.forEach(img => {
        categoryCounts[img.category] = (categoryCounts[img.category] || 0) + 1;
      });

      // Create categories array with counts
      const categories = Object.entries(categoryCounts).map(([name, count]) => ({
        name,
        count,
        color: getCategoryColor(name)
      }));
      console.log('📊 Categories from images:', categories);

      // Return ONLY image-related data (NO training metrics from localStorage)
      const result = {
        totalImages: savedImages.length,
        categories,
        // NO model metrics - these come from CNN backend only
        predictionsMade: parseInt(localStorage.getItem('predictionCount') || '0') // Real predictions from actual usage
      };
      
      console.log('✅ Local IMAGE data loaded:', result);
      return result;
    } catch (error) {
      console.error('❌ Error loading local image data:', error);
      return {
        totalImages: 0,
        categories: [],
        predictionsMade: 0
      };
    }
  };

  const getCategoryColor = (categoryName) => {
    const colors = {
      'dog': '#3B82F6',
      'cat': '#EF4444', 
      'bird': '#10B981',
      'default': '#8B5CF6'
    };
    return colors[categoryName.toLowerCase()] || colors.default;
  };

  const stats = [
    { 
      label: 'Images Uploaded', 
      value: dashboardData.totalImages.toLocaleString(), 
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    },
    { 
      label: 'Categories', 
      value: dashboardData.categories.length, 
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    },
    { 
      label: 'Model Accuracy', 
      value: `${dashboardData.modelAccuracy.toFixed(1)}%`, 
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.3 0 2.52.28 3.63.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    },
    { 
      label: 'Predictions Made', 
      value: dashboardData.predictionsMade.toLocaleString(), 
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    }
  ];

  const maxCount = Math.max(...dashboardData.categories.map(cat => cat.count));

  return (
    <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-6 animate-fade-in">
            <div className="relative">
              <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-4 animate-gradient-x">
                AI-Powered Image Classification
              </h1>
              <div className="absolute -top-2 -left-2 w-full h-full bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-blue-600/20 blur-3xl -z-10 animate-pulse-slow"></div>
            </div>
            <p className="text-xl text-purple-600/80 max-w-3xl mx-auto leading-relaxed animate-slide-up">
              Train custom CNN models to classify your images with high accuracy. 
              Upload, label, train, and predict - all in one beautiful interface.
            </p>
            
            {/* Dynamic Status Indicator */}
            {isRefreshing && (
              <div className="flex items-center justify-center space-x-2 text-purple-600/80 animate-pulse">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="animate-spin">
                  <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="text-sm">Updating dashboard...</span>
              </div>
            )}

            {/* Data Quality Warnings */}
            {dashboardData.hasInsufficientData && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6 animate-slide-up">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-yellow-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-medium text-yellow-800">Limited Training Data</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      With only {dashboardData.totalImages} images, model accuracy may not be reliable. 
                      Upload at least 10-20 images per category for better results.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!dashboardData.isMetricsReliable && dashboardData.totalImages > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 animate-slide-up">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-blue-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-medium text-blue-800">Model Not Trained</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Upload images and train a model to see real accuracy metrics and performance data.
                    </p>
                  </div>
                </div>
              </div>
            )}
            </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className="group bg-gradient-to-br from-white/80 to-purple-50/50 backdrop-blur-sm rounded-3xl p-6 shadow-xl shadow-purple-100/30 border border-purple-100/50 hover:shadow-2xl hover:shadow-purple-200/40 transition-all duration-500 hover:-translate-y-2 hover:rotate-1 animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between">
              <div className="animate-fade-in-left" style={{ animationDelay: `${index * 100 + 200}ms` }}>
                <p className="text-sm font-medium text-purple-600/80 mb-2">{stat.label}</p>
                <p className={`text-3xl font-bold ${stat.color} animate-count-up`}>{stat.value}</p>
              </div>
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.bgColor} shadow-lg shadow-purple-100/30 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 animate-bounce-slow`} style={{ animationDelay: `${index * 100 + 400}ms` }}>
                <div className={`${stat.color} animate-pulse`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Distribution Bar Chart */}
        <div className="bg-gradient-to-br from-white/80 to-pink-50/50 backdrop-blur-sm rounded-3xl p-8 shadow-xl shadow-pink-100/30 border border-pink-100/50 hover:shadow-2xl hover:shadow-pink-200/40 transition-all duration-500 hover:-translate-y-1 animate-slide-up" style={{ animationDelay: '600ms' }}>
          <h3 className="text-xl font-semibold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-6 animate-fade-in">Image Categories Distribution</h3>
          <div className="space-y-6">
            {dashboardData.categories.map((category, index) => (
              <div key={index} className="space-y-3 animate-fade-in-left" style={{ animationDelay: `${800 + index * 100}ms` }}>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-purple-600/80">{category.name}</span>
                  <span className="text-sm font-semibold text-purple-700 animate-count-up">{category.count}</span>
                </div>
                <div className="w-full bg-gradient-to-r from-purple-100/50 to-pink-100/50 rounded-full h-4 shadow-inner">
                  <div 
                    className="h-4 rounded-full transition-all duration-1000 shadow-lg animate-progress-bar"
                    style={{ 
                      width: `${(category.count / maxCount) * 100}%`,
                      background: `linear-gradient(135deg, ${category.color}, ${category.color}CC)`,
                      animationDelay: `${1000 + index * 200}ms`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Training Progress */}
        <div className="bg-gradient-to-br from-white/80 to-blue-50/50 backdrop-blur-sm rounded-3xl p-8 shadow-xl shadow-blue-100/30 border border-blue-100/50 hover:shadow-2xl hover:shadow-blue-200/40 transition-all duration-500 hover:-translate-y-1 animate-slide-up" style={{ animationDelay: '700ms' }}>
          <h3 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-6 animate-fade-in">Training Progress</h3>
          <div className="space-y-6">
            <div className="text-center animate-fade-in" style={{ animationDelay: '900ms' }}>
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2 animate-count-up">
                {dashboardData.modelAccuracy.toFixed(1)}%
              </div>
              <p className="text-purple-600/80">Current Model Accuracy</p>
            </div>
            
            {dashboardData.modelMetrics && (
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-emerald-100/50 to-teal-100/50 rounded-2xl border border-emerald-200/50 hover:scale-105 transition-all duration-300 animate-bounce-in" style={{ animationDelay: '1100ms' }}>
                  <div className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent animate-count-up">
                    {(dashboardData.modelMetrics.precision * 100).toFixed(1)}%
                  </div>
                  <p className="text-sm text-emerald-600/80">Precision</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-blue-100/50 to-indigo-100/50 rounded-2xl border border-blue-200/50 hover:scale-105 transition-all duration-300 animate-bounce-in" style={{ animationDelay: '1200ms' }}>
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent animate-count-up">
                    {(dashboardData.modelMetrics.recall * 100).toFixed(1)}%
                  </div>
                  <p className="text-sm text-blue-600/80">Recall</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-purple-100/50 to-pink-100/50 rounded-2xl border border-purple-200/50 hover:scale-105 transition-all duration-300 animate-bounce-in" style={{ animationDelay: '1300ms' }}>
                  <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent animate-count-up">
                    {(dashboardData.modelMetrics.f1Score * 100).toFixed(1)}%
                  </div>
                  <p className="text-sm text-purple-600/80">F1-Score</p>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-orange-100/50 to-yellow-100/50 rounded-2xl border border-orange-200/50 hover:scale-105 transition-all duration-300 animate-bounce-in" style={{ animationDelay: '1400ms' }}>
                  <div className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-yellow-600 bg-clip-text text-transparent animate-count-up">
                    {dashboardData.predictionsMade}
                  </div>
                  <p className="text-sm text-orange-600/80">Predictions</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Training Curves */}
      {dashboardData.trainingHistory.accuracy.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Training Curves</h3>
          <div className="h-80 overflow-hidden">
            <svg width="100%" height="100%" viewBox="0 0 800 300" className="overflow-hidden">
              {/* Grid lines */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Accuracy curve */}
              {dashboardData.trainingHistory.accuracy.length > 1 ? (
                <polyline
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="3"
                  points={dashboardData.trainingHistory.accuracy.map((acc, i) => {
                    const x = (i * 800) / (dashboardData.trainingHistory.accuracy.length - 1);
                    const y = Math.max(20, Math.min(280, 300 - (acc * 280) + 20));
                    return `${x},${y}`;
                  }).join(' ')}
                />
              ) : (
                <line
                  x1="0"
                  y1={Math.max(20, Math.min(280, 300 - (dashboardData.trainingHistory.accuracy[0] * 280) + 20))}
                  x2="800"
                  y2={Math.max(20, Math.min(280, 300 - (dashboardData.trainingHistory.accuracy[0] * 280) + 20))}
                  stroke="#3B82F6"
                  strokeWidth="3"
                />
              )}
              
              {/* Loss curve */}
              {dashboardData.trainingHistory.loss.length > 1 ? (
                <polyline
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="3"
                  points={dashboardData.trainingHistory.loss.map((loss, i) => {
                    const x = (i * 800) / (dashboardData.trainingHistory.loss.length - 1);
                    const y = Math.max(20, Math.min(280, 300 - (loss * 150)));
                    return `${x},${y}`;
                  }).join(' ')}
                />
              ) : (
                <line
                  x1="0"
                  y1={Math.max(20, Math.min(280, 300 - (dashboardData.trainingHistory.loss[0] * 150)))}
                  x2="800"
                  y2={Math.max(20, Math.min(280, 300 - (dashboardData.trainingHistory.loss[0] * 150)))}
                  stroke="#EF4444"
                  strokeWidth="3"
                />
              )}
              
              {/* Data points */}
              {dashboardData.trainingHistory.accuracy.map((acc, i) => {
                const x = dashboardData.trainingHistory.accuracy.length > 1 
                  ? (i * 800) / (dashboardData.trainingHistory.accuracy.length - 1)
                  : 400; // Center for single point
                const y = Math.max(20, Math.min(280, 300 - (acc * 280) + 20));
                return (
                  <circle
                    key={`acc-${i}`}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#3B82F6"
                  />
                );
              })}
              
              {dashboardData.trainingHistory.loss.map((loss, i) => {
                const x = dashboardData.trainingHistory.loss.length > 1 
                  ? (i * 800) / (dashboardData.trainingHistory.loss.length - 1)
                  : 400; // Center for single point
                const y = Math.max(20, Math.min(280, 300 - (loss * 150)));
                return (
                  <circle
                    key={`loss-${i}`}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#EF4444"
                  />
                );
              })}
              
              {/* Legend */}
              <g transform="translate(20, 20)">
                <rect x="0" y="0" width="12" height="3" fill="#3B82F6"/>
                <text x="20" y="12" fontSize="12" fill="#374151">Accuracy</text>
                <rect x="0" y="20" width="12" height="3" fill="#EF4444"/>
                <text x="20" y="32" fontSize="12" fill="#374151">Loss</text>
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* Confusion Matrix */}
      {dashboardData.modelMetrics && (
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Confusion Matrix</h3>
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <table className="min-w-full">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-sm font-medium text-gray-500"></th>
                    {dashboardData.categories.map((cat, i) => (
                      <th key={i} className="px-4 py-2 text-sm font-medium text-gray-500 text-center">
                        {cat.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.modelMetrics.trainingConfusionMatrix?.map((row, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 text-sm font-medium text-gray-500 text-right">
                        {dashboardData.categories[i]?.name || `Class ${i + 1}`}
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link 
          to="/upload" 
          className="group bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 text-white rounded-3xl p-6 shadow-xl shadow-blue-200/30 hover:shadow-2xl hover:shadow-blue-300/40 transition-all duration-500 hover:scale-105 hover:-translate-y-2 animate-slide-up"
          style={{ animationDelay: '1500ms' }}
          onClick={() => {
            setTimeout(() => {
              const mainElement = document.querySelector('main');
              if (mainElement) {
                mainElement.scrollTo({ top: 0, behavior: 'smooth' });
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 100);
          }}
        >
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-white/20 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="animate-bounce-slow">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Upload Images</h3>
              <p className="text-blue-100 text-sm">Add new training data</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/train" 
          className="group bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 text-white rounded-3xl p-6 shadow-xl shadow-emerald-200/30 hover:shadow-2xl hover:shadow-emerald-300/40 transition-all duration-500 hover:scale-105 hover:-translate-y-2 animate-slide-up"
          style={{ animationDelay: '1600ms' }}
          onClick={() => {
            setTimeout(() => {
              const mainElement = document.querySelector('main');
              if (mainElement) {
                mainElement.scrollTo({ top: 0, behavior: 'smooth' });
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 100);
          }}
        >
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-white/20 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="animate-bounce-slow">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Train Model</h3>
              <p className="text-emerald-100 text-sm">Start training process</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/predict" 
          className="group bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 text-white rounded-3xl p-6 shadow-xl shadow-purple-200/30 hover:shadow-2xl hover:shadow-purple-300/40 transition-all duration-500 hover:scale-105 hover:-translate-y-2 animate-slide-up"
          style={{ animationDelay: '1700ms' }}
          onClick={() => {
            setTimeout(() => {
              const mainElement = document.querySelector('main');
              if (mainElement) {
                mainElement.scrollTo({ top: 0, behavior: 'smooth' });
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 100);
          }}
        >
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-white/20 rounded-2xl group-hover:rotate-12 transition-transform duration-300">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="animate-bounce-slow">
                <path d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.3 0 2.52.28 3.63.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Predict Images</h3>
              <p className="text-purple-100 text-sm">Test your model</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default HomePage;
