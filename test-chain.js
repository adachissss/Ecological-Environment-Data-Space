const chainController = require('./controllers/chainController');

console.log('=== ChainController Exports ===');
console.log('Keys:', Object.keys(chainController));
console.log('uploadAnimalTrackToChain:', typeof chainController.uploadAnimalTrackToChain);
console.log('uploadLakeToChain:', typeof chainController.uploadLakeToChain);
console.log('uploadAirQualityToChain:', typeof chainController.uploadAirQualityToChain);
console.log('uploadPlantToChain:', typeof chainController.uploadPlantToChain);
