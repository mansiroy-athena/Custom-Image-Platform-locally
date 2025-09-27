# CNN Image Classifier Platform

A machine learning application for image classification using Convolutional Neural Networks (CNN) built with React and TensorFlow.js. This platform allows users to upload images, train a custom CNN model, and make predictions - all running entirely in the browser without any backend dependencies.

##  Features

- Image Upload & Labeling**: Upload images and assign custom categories
- CNN Model Training**: Train a Convolutional Neural Network using TensorFlow.js
- Real-time Prediction**: Classify new images using the trained model
- Dynamic Metrics**: Real-time accuracy, precision, recall, and F1-score calculations
- Training Visualization**: Interactive graphs showing training progress
- Local Storage**: All data persisted in browser localStorage
- Modern UI**: Beautiful, responsive interface with Tailwind CSS

## Project Structure

```
Custom-Image-Platform-Local/
├── 📁 src/                          # Frontend source code
│   ├── 📁 components/               # Reusable UI components
│   │   ├── Header.jsx              # Navigation header
│   │   └── Sidebar.jsx             # Side navigation menu
│   ├── 📁 pages/                   # Main application pages
│   │   ├── HomePage.jsx            # Dashboard with metrics
│   │   ├── UploadPage.jsx          # Image upload & labeling
│   │   ├── TrainPage.jsx           # Model training interface
│   │   └── PredictPage.jsx         # Image prediction
│   ├── 📁 services/                # Business logic services
│   │   ├── mlService.js            # TensorFlow.js ML operations
│   │   └── api.js                  # API utilities (legacy)
│   ├── App.jsx                     # Main application component
│   ├── main.jsx                    # Application entry point
│   └── index.css                   # Global styles
├── 📁 public/                      # Static assets
├── index.html                      # HTML template with TensorFlow.js CDN
├── package.json                    # Node.js dependencies
├── vite.config.js                  # Vite configuration
├── tailwind.config.js              # Tailwind CSS configuration
└── README.md                       # This documentation
```

### Detailed File Structure

```
src/
├── components/
│   ├── Header.jsx                 # Top navigation bar with menu toggle
│   └── Sidebar.jsx                # Collapsible side navigation menu
├── pages/
│   ├── HomePage.jsx               # Dashboard with metrics and charts
│   ├── UploadPage.jsx             # Image upload and category management
│   ├── TrainPage.jsx              # CNN model training interface
│   └── PredictPage.jsx            # Image prediction and results
├── services/
│   ├── mlService.js               # Core ML operations with TensorFlow.js
│   └── api.js                     # Legacy API utilities (unused)
├── App.jsx                        # Main app component with routing
├── main.jsx                       # React app entry point
└── index.css                      # Global styles and Tailwind imports

Key Files:
├── index.html                     # HTML template with TensorFlow.js CDN
├── package.json                   # Dependencies and scripts
├── vite.config.js                 # Vite build configuration
├── tailwind.config.js             # Tailwind CSS configuration
└── README.md                      # This documentation
```

## Technology Stack

### Frontend
- **React 19.1.1** - UI framework
- **React Router DOM 7.9.2** - Client-side routing
- **TensorFlow.js 4.22.0** - Machine learning in the browser
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **Vite 7.1.7** - Build tool and dev server

### Machine Learning
- **TensorFlow.js** - CNN model implementation
- **Convolutional Neural Network** - Image classification architecture
- **Browser-based Training** - No server required

## Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Modern web browser** (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Custom-Image-Platform-Local
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production
```bash
npm run build
npm run preview
```

### Quick Demo (5 minutes)

1. **Upload Images**:
   - Go to `/upload`
   - Add categories: "cat", "dog", "bird"
   - Upload 5-10 images per category
   - Save images

2. **Train Model**:
   - Go to `/train`
   - Click "Train Model"
   - Wait for training to complete (1-2 minutes)

3. **Make Predictions**:
   - Go to `/predict`
   - Upload a new image
   - Click "Predict Image"
   - View classification results

4. **View Dashboard**:
   - Go to `/` (home)
   - See training metrics and visualizations

## Workflow Guide

### Application Workflow Diagram

```
┌─────────────────┐     ┌─────────────────┐    ┌─────────────────┐     ┌─────────────────┐
│      UPLOAD     │     │      TRAIN      │    │      PREDICT    │     │      DASHBOARD  │
│   Images &      │───▶│   CNN Model     │───▶│   New Images    │───▶│   View Results  │
│   Labels        │     │   Training      │    │   Classification│     │   & Metrics     │
└─────────────────┘     └─────────────────┘    └─────────────────┘     └─────────────────┘
         │                       │                       │                       │
         ▼                       ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ localStorage    │    │ TensorFlow.js   │    │ Model Inference │    │ Real-time       │
│ Image Storage   │    │ CNN Training    │    │ & Results       │    │ Visualizations  │
└─────────────────┘    └─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 1.  Upload Images (`/upload`)
1. Add Categories: Create custom labels for your images (e.g., "cat", "dog", "bird")
2. Upload Images: Select multiple images from your device
3. Assign Labels: Drag and drop images to their respective categories
4. Save: Store images and labels in browser localStorage

Features:
- Drag & drop interface
- Multiple image formats supported (JPG, PNG, etc.)
- Real-time category statistics
- Image preview with labels

### 2.  Train Model (`/train`)
1. **Configure Training**: Set epochs, batch size, and learning rate
2. **Start Training**: Click "Train Model" to begin CNN training
3. **Monitor Progress**: Watch real-time training metrics and progress
4. **View Results**: See accuracy, loss curves, and confusion matrix

CNN Architecture:
```
Input Layer: 64x64x1 (grayscale images)
↓
Convolutional Layer: 32 filters, 3x3 kernel
↓
MaxPooling Layer: 2x2 pool size
↓
Convolutional Layer: 64 filters, 3x3 kernel
↓
MaxPooling Layer: 2x2 pool size
↓
Flatten Layer
↓
Dense Layer: 128 neurons + Dropout (0.5)
↓
Dense Layer: 64 neurons + Dropout (0.3)
↓
Output Layer: N classes (softmax)
```

### 3. 🔮 Predict Images (`/predict`)
1. **Select Image**: Choose an image to classify
2. **Run Prediction**: Click "Predict Image" to classify
3. **View Results**: See predicted class and confidence scores
4. **Model Info**: View training accuracy and available classes

### 4. 📊 Dashboard (`/`)
- **Overview Metrics**: Total images, categories, training accuracy
- **Training History**: Interactive loss and accuracy curves
- **Confusion Matrix**: Visual representation of model performance
- **Recent Predictions**: History of predictions made

## 🔧 Technical Implementation

### Data Flow
```
1. Image Upload → Base64 Encoding → localStorage
2. Training Data → Feature Extraction → CNN Training
3. Model Training → Metrics Calculation → localStorage
4. Prediction → Model Inference → Results Display
```

### 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER ENVIRONMENT                      │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   React UI      │  │  TensorFlow.js  │  │  localStorage   │  │
│  │   Components    │◄─┤  ML Engine      │◄─┤  Data Storage   │  │
│  │                 │  │                 │  │                 │  │
│  │ • HomePage      │  │ • CNN Model     │  │ • Images        │  │
│  │ • UploadPage    │  │ • Training      │  │ • Categories    │  │
│  │ • TrainPage     │  │ • Prediction    │  │ • Results       │  │
│  │ • PredictPage   │  │ • Metrics       │  │ • History       │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 🔄 Component Communication

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  UploadPage │───▶│  MLService  │───▶│ localStorage│
│             │    │             │    │             │
│ • File I/O  │    │ • CNN Logic │    │ • Persist   │
│ • Categories│    │ • Training  │    │ • Retrieve  │
│ • Validation│    │ • Prediction│    │ • Update    │
└─────────────┘    └─────────────┘    └─────────────┘
       │                   │                   │
       ▼                   ▼                   ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  TrainPage  │    │  PredictPage│    │  HomePage   │
│             │    │             │    │             │
│ • Progress  │    │ • Inference │    │ • Dashboard │
│ • Metrics   │    │ • Results   │    │ • Charts    │
│ • Controls  │    │ • Display   │    │ • Stats     │
└─────────────┘    └─────────────┘    └─────────────┘
```

### Storage Schema
```javascript
// localStorage keys
{
  "image_<id>": {
    "name": "filename.jpg",
    "data": "base64_encoded_data",
    "category": "cat",
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "training_results": {
    "accuracy": 0.867,
    "precision": 0.85,
    "recall": 0.88,
    "f1Score": 0.86,
    "trainingConfusionMatrix": [...],
    "categories": ["cat", "dog", "bird"],
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "predictionCount": 5
}
```

### CNN Model Details
- **Input**: 64x64 grayscale images
- **Architecture**: 2 Conv + 2 MaxPool + 2 Dense layers
- **Activation**: ReLU for hidden layers, Softmax for output
- **Optimizer**: Adam
- **Loss Function**: Categorical Crossentropy
- **Regularization**: Dropout layers to prevent overfitting

## 📊 Metrics & Evaluation

### Training Metrics
- **Accuracy**: Overall classification accuracy
- **Precision**: True positives / (True positives + False positives)
- **Recall**: True positives / (True positives + False negatives)
- **F1-Score**: Harmonic mean of precision and recall
- **Confusion Matrix**: Detailed classification breakdown

### Visualization
- **Training Curves**: Loss and accuracy over epochs
- **Confusion Matrix**: Visual classification performance
- **Category Distribution**: Image count per category
- **Prediction History**: Recent classification results

## 🎨 UI Components

### Pages
- **HomePage**: Dashboard with metrics and visualizations
- **UploadPage**: Image upload and category management
- **TrainPage**: Model training interface with progress tracking
- **PredictPage**: Image prediction with results display

### Components
- **Header**: Top navigation with menu toggle
- **Sidebar**: Collapsible navigation menu
- **MLService**: Core machine learning operations

## 🔍 Troubleshooting

### Common Issues

1. **TensorFlow.js not loading**
   - Check internet connection (CDN dependency)
   - Verify TensorFlow.js script in `index.html`

2. **Training not starting**
   - Ensure images are uploaded and labeled
   - Check browser console for errors
   - Verify TensorFlow.js is loaded

3. **Prediction not working**
   - Train a model first
   - Check if model is saved in localStorage
   - Verify image format compatibility

4. **Data not persisting**
   - Check browser localStorage quota
   - Ensure localStorage is enabled
   - Clear browser cache if needed

### Browser Compatibility
- **Chrome**: ✅ Recommended
- **Firefox**: ✅ Supported
- **Safari**: ✅ Supported
- **Edge**: ✅ Supported

## 🚀 Performance Optimization

### Memory Management
- Images are automatically resized to 64x64 to reduce memory usage
- TensorFlow.js operations use `tf.tidy()` for automatic memory cleanup
- Large datasets are processed in batches

### Training Optimization
- Configurable batch size and epochs
- Early stopping to prevent overfitting
- Dropout layers for regularization
- Learning rate scheduling

## 🔒 Security & Privacy

- **No Data Transmission**: All processing happens locally
- **No Server Dependencies**: Complete frontend-only solution
- **Local Storage Only**: Data never leaves the browser
- **No External APIs**: No data sent to third parties




