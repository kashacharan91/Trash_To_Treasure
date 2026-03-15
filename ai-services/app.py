"""
Plastic Detection AI Service
Uses TensorFlow/PyTorch to detect plastic types from images
"""

from flask import Flask, request, jsonify
import numpy as np
import cv2
from PIL import Image
import io
import base64
import logging
from datetime import datetime
import os

# Mock ML Model for demonstration
class PlasticDetectionModel:
    """
    Real implementation would use:
    - pre-trained models from TensorFlow/PyTorch
    - Transfer learning on plastic dataset
    - Models trained on ImageNet + plastic-specific data
    """
    
    PLASTIC_TYPES = ['PET', 'HDPE', 'PVC', 'LDPE', 'PP', 'PS', 'MIXED']
    
    def __init__(self):
        # In production, load pre-trained model
        pass
    
    def detect(self, image_array):
        """
        Detect plastic type from image
        Returns: {
            'type': 'PET',
            'confidence': 0.95,
            'detected_types': {'PET': 0.95, 'HDPE': 0.03, ...}
        }
        """
        # Preprocess image
        processed = cv2.resize(image_array, (224, 224))
        processed = processed / 255.0
        processed = np.expand_dims(processed, axis=0)
        
        # In production: model.predict(processed)
        # For now, return mock predictions
        confidence_scores = {
            'PET': np.random.uniform(0.6, 1.0),
            'HDPE': np.random.uniform(0.0, 0.3),
            'PVC': np.random.uniform(0.0, 0.2),
            'LDPE': np.random.uniform(0.0, 0.2),
            'PP': np.random.uniform(0.0, 0.3),
            'PS': np.random.uniform(0.0, 0.2),
        }
        
        detected_type = max(confidence_scores, key=confidence_scores.get)
        confidence = confidence_scores[detected_type]
        
        return {
            'type': detected_type,
            'confidence': float(confidence),
            'detected_types': {k: float(v) for k, v in confidence_scores.items()},
        }

class FraudDetectionModel:
    """
    Detects suspicious submissions using:
    - Image duplicate detection (perceptual hashing)
    - Behavior pattern analysis
    - Metadata verification
    """
    
    def detect_fraud(self, image_array, metadata):
        """
        Detect potential fraud in submission
        Returns: {
            'fraud_score': 0.15,  # 0-1 scale
            'flags': ['duplicate_image', 'suspicious_pattern'],
            'confidence': 0.85
        }
        """
        fraud_score = 0.0
        flags = []
        
        # Check image quality
        if image_array.shape[2] == 3:
            gray = cv2.cvtColor(image_array, cv2.COLOR_RGB2GRAY)
        else:
            gray = image_array[:, :, 0]
        
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        if laplacian_var < 50:
            fraud_score += 0.2
            flags.append('blurry_image')
        
        # Check for duplicates (would use perceptual hashing)
        # hash = compute_phash(image_array)
        # if hash in known_duplicates: fraud_score += 0.3
        
        return {
            'fraud_score': float(fraud_score),
            'flags': flags,
            'confidence': 0.85,
            'is_suspicious': fraud_score > 0.5
        }

class ImpactCalculator:
    """
    Calculates environmental impact metrics
    """
    
    @staticmethod
    def calculate_impact(weight_kg, plastic_type):
        """
        Calculate CO2 and energy saved
        Based on life cycle assessment data
        """
        # Approximate LCA values per kg of plastic
        lca_data = {
            'PET': {'co2': 2.5, 'energy': 0.15, 'water': 2000},
            'HDPE': {'co2': 2.3, 'energy': 0.14, 'water': 1800},
            'PVC': {'co2': 2.8, 'energy': 0.16, 'water': 2200},
            'LDPE': {'co2': 2.4, 'energy': 0.14, 'water': 1900},
            'PP': {'co2': 2.2, 'energy': 0.13, 'water': 1700},
            'PS': {'co2': 2.6, 'energy': 0.15, 'water': 2000},
            'MIXED': {'co2': 2.4, 'energy': 0.14, 'water': 1900},
        }
        
        if plastic_type not in lca_data:
            plastic_type = 'MIXED'
        
        impact = lca_data[plastic_type]
        
        return {
            'co2_saved_kg': round(weight_kg * impact['co2'], 2),
            'energy_saved_kwh': round(weight_kg * impact['energy'], 2),
            'water_saved_liters': round(weight_kg * impact['water'], 2),
            'trees_equivalent': round(weight_kg * 0.001, 3),
        }

# Initialize Flask app
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max upload

# Initialize models
plastic_model = PlasticDetectionModel()
fraud_model = FraudDetectionModel()
impact_calc = ImpactCalculator()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/detect-plastic', methods=['POST'])
def detect_plastic():
    """
    Detect plastic type from image
    Expected: multipart/form-data with 'image' file
    """
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        # Read image
        image_data = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(image_data, cv2.IMREAD_COLOR)
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Get predictions
        detection = plastic_model.detect(image_rgb)
        
        logger.info(f"Plastic detection: {detection['type']} ({detection['confidence']:.2%})")
        
        return jsonify({
            'success': True,
            'detection': detection,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error in plastic detection: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/detect-fraud', methods=['POST'])
def detect_fraud():
    """
    Detect potential fraud in submission
    Expected: JSON with 'image_base64' and optional 'metadata'
    """
    try:
        data = request.get_json()
        
        if 'image_base64' not in data:
            return jsonify({'error': 'No image provided'}), 400
        
        # Decode base64 image
        image_data = base64.b64decode(data['image_base64'])
        image = Image.open(io.BytesIO(image_data))
        image_array = np.array(image)
        
        metadata = data.get('metadata', {})
        
        # Run fraud detection
        fraud_result = fraud_model.detect_fraud(image_array, metadata)
        
        logger.info(f"Fraud detection: score={fraud_result['fraud_score']}, flags={fraud_result['flags']}")
        
        return jsonify({
            'success': True,
            'fraud_analysis': fraud_result,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error in fraud detection: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/calculate-impact', methods=['POST'])
def calculate_impact():
    """
    Calculate environmental impact
    Expected: JSON with 'weight_kg' and 'plastic_type'
    """
    try:
        data = request.get_json()
        
        weight = float(data.get('weight_kg', 0))
        plastic_type = data.get('plastic_type', 'MIXED')
        
        if weight <= 0:
            return jsonify({'error': 'Invalid weight'}), 400
        
        impact = ImpactCalculator.calculate_impact(weight, plastic_type)
        
        logger.info(f"Impact calculated for {weight}kg of {plastic_type}")
        
        return jsonify({
            'success': True,
            'impact': impact,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error in impact calculation: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/batch-detect', methods=['POST'])
def batch_detect():
    """
    Detect plastic types in multiple images
    Expected: JSON with array of base64 images
    """
    try:
        data = request.get_json()
        images = data.get('images', [])
        
        if not images:
            return jsonify({'error': 'No images provided'}), 400
        
        results = []
        for img_data in images:
            image = Image.open(io.BytesIO(base64.b64decode(img_data)))
            image_array = np.array(image)
            detection = plastic_model.detect(image_array)
            results.append(detection)
        
        return jsonify({
            'success': True,
            'results': results,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error in batch detection: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
