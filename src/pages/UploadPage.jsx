import React, { useState, useRef, useEffect } from 'react';

const UploadPage = () => {
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [savedImages, setSavedImages] = useState([]);
  const fileInputRef = useRef(null);
  const isLoadingImagesRef = useRef(false);
  const hasLoadedImagesRef = useRef(false);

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
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files) => {
    const fileArray = Array.from(files);
    const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));
    
    const newImages = imageFiles.map(file => ({
      id: Date.now() + Math.random(),
      file,
      preview: URL.createObjectURL(file),
      category: selectedCategory || 'unlabeled',
      name: file.name
    }));
    
    setImages(prev => [...prev, ...newImages]);
  };

  const handleFileInput = (e) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  // Load categories and saved images on component mount
  useEffect(() => {
    if (hasLoadedImagesRef.current) {
      console.log('⏳ Images already loaded, skipping useEffect');
      return;
    }
    
    console.log('🚀 useEffect triggered - loading categories and images');
    hasLoadedImagesRef.current = true;
    loadCategories();
    loadSavedImages();
  }, []);

  const loadSavedImages = () => {
    if (isLoadingImagesRef.current) {
      console.log('⏳ Already loading images, skipping...');
      return;
    }
    
    try {
      isLoadingImagesRef.current = true;
      console.log('🔄 Loading saved images from localStorage...', new Date().toISOString());
      console.trace('📍 loadSavedImages called from:');
      const loadedImages = [];
      
      // Get all localStorage keys
      const allKeys = Object.keys(localStorage);
      console.log('All localStorage keys:', allKeys);
      
      // Filter image keys
      const imageKeys = allKeys.filter(key => key.startsWith('image_'));
      console.log('Image keys found:', imageKeys);
      
      // Load each image
      for (const key of imageKeys) {
        try {
          const imageData = JSON.parse(localStorage.getItem(key));
          if (imageData && imageData.name && imageData.category) {
            loadedImages.push(imageData);
            console.log(`✅ Loaded image: ${imageData.name} (${imageData.category})`);
          } else {
            console.log(`⚠️ Invalid image data for key: ${key}`);
          }
        } catch (parseError) {
          console.error(`❌ Error parsing image data for key ${key}:`, parseError);
        }
      }
      
      console.log(`📊 Total loaded images: ${loadedImages.length}`);
      console.log('Loaded saved images:', loadedImages);
      setSavedImages(loadedImages);
      
      // Update categories with saved image categories - only if there are new categories
      const savedCategories = [...new Set(loadedImages.map(img => img.category))];
      setCategories(prev => {
        // Convert existing categories to simple names for comparison
        const existingNames = prev.map(cat => typeof cat === 'string' ? cat : cat.name);
        const newCategories = savedCategories.filter(name => !existingNames.includes(name));
        
        if (newCategories.length > 0) {
          console.log('Adding new categories from saved images:', newCategories);
          // Add new categories as objects with count
          const newCategoryObjects = newCategories.map(name => ({ name, count: 0 }));
          return [...prev, ...newCategoryObjects];
        }
        return prev;
      });
      
    } catch (error) {
      console.error('❌ Error loading saved images:', error);
    } finally {
      isLoadingImagesRef.current = false;
    }
  };

  const loadCategories = () => {
    try {
      // Load categories from localStorage
      const categoryCounts = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('image_')) {
          const imageData = JSON.parse(localStorage.getItem(key));
          if (imageData.category) {
            categoryCounts[imageData.category] = (categoryCounts[imageData.category] || 0) + 1;
          }
        }
      }
      
      // Convert to category objects with counts
      const savedCategories = Object.entries(categoryCounts).map(([name, count]) => ({
        name,
        count
      }));
      
      setCategories(savedCategories);
      console.log('📊 Loaded categories:', savedCategories);
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories([]);
    }
  };

  const addCategory = () => {
    console.log('addCategory called with:', newCategory.trim());
    console.log('Current categories:', categories);
    
    if (newCategory.trim() && !categories.find(cat => cat.name === newCategory.trim())) {
      const newCategoryName = newCategory.trim();
      console.log('Adding category locally:', newCategoryName);
      
      setCategories(prev => {
        const updated = [...prev, { name: newCategoryName, count: 0 }];
        console.log('Updated categories:', updated);
        return updated;
      });
      
      setNewCategory('');
      console.log(`Category "${newCategoryName}" added successfully!`);
      alert(`Category "${newCategoryName}" added successfully!`);
    } else if (newCategory.trim() && categories.find(cat => cat.name === newCategory.trim())) {
      alert('Category already exists!');
    } else if (!newCategory.trim()) {
      alert('Please enter a category name!');
    }
  };

  const updateImageCategory = (imageId, category) => {
    setImages(prev => 
      prev.map(img => 
        img.id === imageId ? { ...img, category } : img
      )
    );
  };

  const removeImage = (imageId) => {
    setImages(prev => {
      const image = prev.find(img => img.id === imageId);
      if (image) {
        URL.revokeObjectURL(image.preview);
      }
      return prev.filter(img => img.id !== imageId);
    });
  };

  const removeCategory = (categoryToRemove) => {
    setCategories(prev => prev.filter(cat => cat.name !== categoryToRemove));
    setImages(prev => 
      prev.map(img => 
        img.category === categoryToRemove ? { ...img, category: 'unlabeled' } : img
      )
    );
  };

  const saveImages = async () => {
    const labeledImages = images.filter(img => img.category !== 'unlabeled');
    
    if (labeledImages.length === 0) {
      alert('Please label at least one image before saving.');
      return;
    }

    try {
      // Save images to localStorage using Promise.all to wait for all FileReader operations
      const savePromises = labeledImages.map(image => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const base64Image = reader.result;
              
              const imageData = {
                id: image.id,
                name: image.name,
                category: image.category,
                base64Image: base64Image,
                timestamp: new Date().toISOString()
              };
              
              localStorage.setItem(`image_${image.id}`, JSON.stringify(imageData));
              console.log(`Image ${image.name} saved locally`);
              resolve();
            } catch (error) {
              reject(error);
            }
          };
          reader.onerror = () => reject(new Error(`Failed to read file: ${image.name}`));
          reader.readAsDataURL(image.file);
        });
      });

      // Wait for all images to be saved
      await Promise.all(savePromises);
      
      // Dispatch event to notify dashboard
      window.dispatchEvent(new CustomEvent('imageUploaded', { 
        detail: { count: labeledImages.length } 
      }));
      
      // Show success message
      alert(`Successfully saved ${labeledImages.length} labeled image(s)!`);
      
      // Refresh saved images by calling the function
      setTimeout(() => {
        loadSavedImages();
      }, 100);
      
      // Remove saved images from the list
      setImages(prev => prev.filter(img => img.category === 'unlabeled'));
      
    } catch (error) {
      console.error('Error saving images:', error);
      alert('Error saving images. Please try again.');
    }
  };

  const getCategoryStats = () => {
    const stats = {};
    images.forEach(img => {
      stats[img.category] = (stats[img.category] || 0) + 1;
    });
    return stats;
  };

  const categoryStats = getCategoryStats();

  const clearAllSavedImages = () => {
    if (window.confirm('Are you sure you want to clear all saved images? This action cannot be undone.')) {
      try {
        // Get all image keys
        const allKeys = Object.keys(localStorage);
        const imageKeys = allKeys.filter(key => key.startsWith('image_'));
        
        // Remove all image keys
        imageKeys.forEach(key => localStorage.removeItem(key));
        
        // Clear saved images state
        setSavedImages([]);
        setCategories([]);
        
        // Dispatch event to notify other components
        window.dispatchEvent(new CustomEvent('imagesCleared'));
        
        alert('All saved images have been cleared.');
        console.log('🗑️ All saved images cleared');
      } catch (error) {
        console.error('Error clearing images:', error);
        alert('Error clearing images. Please try again.');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-800">Upload & Label Images</h1>
        <p className="text-xl text-gray-600">Upload your images and organize them with custom labels for training</p>
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
        <div
          className={`border-3 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
            dragActive 
              ? 'border-blue-500 bg-blue-50 scale-105' 
              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-blue-600">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Drop images here or click to browse
              </h3>
              <p className="text-gray-600">Support for JPG, PNG, GIF, and WebP formats</p>
            </div>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      {/* Categories Section */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">Categories</h2>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Add new category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addCategory()}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Button clicked!');
                addCategory();
              }}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              <div className="flex items-center space-x-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Add</span>
              </div>
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map(category => (
            <div key={category.name} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{category.name}</h3>
                <button 
                  onClick={() => removeCategory(category.name)}
                  className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </button>
              </div>
              <div className="text-sm text-gray-600">
                {categoryStats[category.name] || 0} images
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Images Section */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">
            Uploaded Images ({images.length})
          </h2>
          <div className="flex gap-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.name} value={category.name}>{category.name}</option>
              ))}
              <option value="unlabeled">Unlabeled</option>
            </select>
            {images.filter(img => img.category !== 'unlabeled').length > 0 && (
              <button
                onClick={saveImages}
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl hover:-translate-y-1"
              >
                <div className="flex items-center space-x-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="17,21 17,13 7,13 7,21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="7,3 7,8 15,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Save Labeled Images ({images.filter(img => img.category !== 'unlabeled').length})</span>
                </div>
              </button>
            )}
          </div>
        </div>

        {images.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No images uploaded yet</h3>
            <p className="text-gray-600">Upload some images to get started with training your model</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {images
              .filter(img => !selectedCategory || img.category === selectedCategory)
              .map(image => (
                <div key={image.id} className="bg-gray-50 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative aspect-square">
                    <img 
                      src={image.preview} 
                      alt={image.name} 
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeImage(image.id)}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </button>
                  </div>
                  <div className="p-4 space-y-3">
                    <p className="text-sm font-medium text-gray-800 truncate">{image.name}</p>
                    <select
                      value={image.category}
                      onChange={(e) => updateImageCategory(image.id, e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="unlabeled">Unlabeled</option>
                      {categories.map(category => (
                        <option key={category.name} value={category.name}>{category.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

          {/* Saved Images Section */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">
                Saved Images ({savedImages.length})
              </h2>
              {savedImages.length > 0 && (
                <button
                  onClick={clearAllSavedImages}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                >
                  Clear All
                </button>
              )}
            </div>
        {(() => {
          if (savedImages.length === 0) {
            return (
              <div className="text-center py-8">
                <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                    <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No Saved Images Yet</h3>
                <p className="text-gray-600 mb-4">
                  Upload and label images to see them here.
                </p>
              </div>
            );
          }
          
          return (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {savedImages.map((imageData) => (
                  <div key={imageData.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                    <div className="aspect-square mb-3 rounded-lg overflow-hidden bg-gray-200">
                      <img 
                        src={imageData.base64Image} 
                        alt={imageData.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-800 truncate">{imageData.name}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                          {imageData.category}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(imageData.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="text-center py-4 border-t border-gray-200">
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => window.location.href = '/train'}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl hover:-translate-y-1"
                  >
                    Train Model ({savedImages.length} images)
                  </button>
                  <button
                    onClick={() => window.location.href = '/'}
                    className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-300 font-medium shadow-lg hover:shadow-xl hover:-translate-y-1"
                  >
                    View Dashboard
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Summary Section */}
      {images.length > 0 && (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl p-8 shadow-lg">
          <div className="text-center space-y-6">
            <h3 className="text-2xl font-bold">Upload Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">{images.length}</div>
                <div className="text-blue-100">Total Images</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">{categories.length}</div>
                <div className="text-blue-100">Categories</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">
                  {images.filter(img => img.category !== 'unlabeled').length}
                </div>
                <div className="text-blue-100">Labeled</div>
              </div>
            </div>
            <button className="px-8 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Proceed to Training</span>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;